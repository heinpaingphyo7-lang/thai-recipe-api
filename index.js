const express = require('express')
const cors = require('cors')
const mysql = require('mysql2')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

// A pool reconnects automatically if TiDB closes an idle connection
const connection = mysql.createPool(process.env.DATABASE_URL)

const CATEGORIES = ['Rice', 'Noodles', 'Soup', 'Curry', 'Salad', 'Dessert']

// Recipes + the username of the person who added them
const RECIPE_SELECT =
  'SELECT r.*, u.username AS owner FROM recipes r LEFT JOIN users u ON r.user_id = u.id'

// Checks that the request body has every field we need.
// Returns an error message, or null if everything is OK.
function checkRecipe(body) {
  const required = ['name', 'cook_time', 'level', 'category', 'description', 'ingredients', 'steps', 'user_id']
  for (const field of required) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `Missing field: ${field}`
    }
  }
  if (!['Easy', 'Medium', 'Hard'].includes(body.level)) {
    return 'level must be Easy, Medium or Hard'
  }
  if (!CATEGORIES.includes(body.category)) {
    return 'category must be one of: ' + CATEGORIES.join(', ')
  }
  if (isNaN(parseInt(body.cook_time))) {
    return 'cook_time must be a number'
  }
  return null
}

// Only the person who added a recipe may change or delete it.
// Calls done(errorStatus, message) or done(null) if allowed.
function checkOwner(recipeId, userId, done) {
  connection.query(
    'SELECT user_id FROM recipes WHERE id = ?', [recipeId],
    function (err, results) {
      if (err) return done(500, 'Database error')
      if (results.length === 0) return done(404, 'Recipe not found')
      if (results[0].user_id === null || results[0].user_id != userId) {
        return done(403, 'You can only change your own recipes')
      }
      done(null)
    }
  )
}

app.get('/', (req, res) => {
  res.send('Thai Recipe Book API')
})

// ===================== USERS =====================

// REGISTER: create a new account
app.post('/register', (req, res) => {
  const username = (req.body.username || '').trim()
  const password = req.body.password || ''
  if (username.length < 3) {
    return res.status(400).send({ message: 'Username must be at least 3 characters' })
  }
  if (password.length < 4) {
    return res.status(400).send({ message: 'Password must be at least 4 characters' })
  }
  connection.query(
    'SELECT id FROM users WHERE username = ?', [username],
    function (err, results) {
      if (err) {
        console.error('Error in POST /register:', err)
        return res.status(500).send({ message: 'Database error' })
      }
      if (results.length > 0) {
        return res.status(409).send({ message: 'This username is already taken' })
      }
      // Never save the real password: save a bcrypt hash instead
      const hash = bcrypt.hashSync(password, 10)
      connection.query(
        'INSERT INTO users (username, password) VALUES (?, ?)', [username, hash],
        function (err, result) {
          if (err) {
            console.error('Error in POST /register:', err)
            return res.status(500).send({ message: 'Could not create account' })
          }
          res.status(201).send({ id: result.insertId, username: username })
        }
      )
    }
  )
})

// LOGIN: check username + password
app.post('/login', (req, res) => {
  const username = (req.body.username || '').trim()
  const password = req.body.password || ''
  connection.query(
    'SELECT * FROM users WHERE username = ?', [username],
    function (err, results) {
      if (err) {
        console.error('Error in POST /login:', err)
        return res.status(500).send({ message: 'Database error' })
      }
      if (results.length === 0 || !bcrypt.compareSync(password, results[0].password)) {
        return res.status(401).send({ message: 'Wrong username or password' })
      }
      res.send({ id: results[0].id, username: results[0].username })
    }
  )
})

// ===================== RECIPES (CRUD) =====================

// READ: get all recipes (newest first)
app.get('/recipes', (req, res) => {
  connection.query(
    RECIPE_SELECT + ' ORDER BY r.id DESC',
    function (err, results) {
      if (err) {
        console.error('Error in GET /recipes:', err)
        res.status(500).send('Error getting recipes')
      } else {
        res.send(results)
      }
    }
  )
})

// READ: get one recipe by id
app.get('/recipes/:id', (req, res) => {
  connection.query(
    RECIPE_SELECT + ' WHERE r.id = ?', [req.params.id],
    function (err, results) {
      if (err) {
        console.error('Error in GET /recipes/:id:', err)
        res.status(500).send('Error getting recipe')
      } else if (results.length === 0) {
        res.status(404).send('Recipe not found')
      } else {
        res.send(results[0])
      }
    }
  )
})

// CREATE: add a new recipe (the logged-in user becomes the owner)
app.post('/recipes', (req, res) => {
  const error = checkRecipe(req.body)
  if (error) {
    return res.status(400).send({ message: error })
  }
  const b = req.body
  connection.query(
    'INSERT INTO `recipes` (`name`, `cook_time`, `level`, `category`, `description`, `ingredients`, `steps`, `image`, `user_id`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [b.name, parseInt(b.cook_time), b.level, b.category, b.description,
      b.ingredients, b.steps, b.image || '', b.user_id],
    function (err, results) {
      if (err) {
        console.error('Error in POST /recipes:', err)
        res.status(500).send({ message: 'Error adding recipe' })
      } else {
        res.status(201).send({ message: 'Recipe added', id: results.insertId })
      }
    }
  )
})

// UPDATE: change a recipe (owner only)
app.put('/recipes/:id', (req, res) => {
  const error = checkRecipe(req.body)
  if (error) {
    return res.status(400).send({ message: error })
  }
  checkOwner(req.params.id, req.body.user_id, (status, message) => {
    if (status) return res.status(status).send({ message: message })
    const b = req.body
    connection.query(
      'UPDATE `recipes` SET `name`=?, `cook_time`=?, `level`=?, `category`=?, `description`=?, `ingredients`=?, `steps`=?, `image`=? WHERE id = ?',
      [b.name, parseInt(b.cook_time), b.level, b.category, b.description,
        b.ingredients, b.steps, b.image || '', req.params.id],
      function (err) {
        if (err) {
          console.error('Error in PUT /recipes/:id:', err)
          res.status(500).send({ message: 'Error updating recipe' })
        } else {
          res.send({ message: 'Recipe updated' })
        }
      }
    )
  })
})

// DELETE: remove a recipe (owner only). Example: DELETE /recipes/5?user_id=2
app.delete('/recipes/:id', (req, res) => {
  checkOwner(req.params.id, req.query.user_id, (status, message) => {
    if (status) return res.status(status).send({ message: message })
    connection.query(
      'DELETE FROM `recipes` WHERE id = ?', [req.params.id],
      function (err) {
        if (err) {
          console.error('Error in DELETE /recipes/:id:', err)
          return res.status(500).send({ message: 'Error deleting recipe' })
        }
        // Also remove this recipe from everyone's favorites
        connection.query('DELETE FROM favorites WHERE recipe_id = ?', [req.params.id])
        res.send({ message: 'Recipe deleted' })
      }
    )
  })
})

// ===================== FAVORITES =====================

// Get the recipe ids a user has saved
app.get('/favorites/:userId', (req, res) => {
  connection.query(
    'SELECT recipe_id FROM favorites WHERE user_id = ?', [req.params.userId],
    function (err, results) {
      if (err) {
        console.error('Error in GET /favorites:', err)
        return res.status(500).send({ message: 'Error getting favorites' })
      }
      res.send(results.map((row) => row.recipe_id))
    }
  )
})

// Save a favorite
app.post('/favorites', (req, res) => {
  const { user_id, recipe_id } = req.body
  if (!user_id || !recipe_id) {
    return res.status(400).send({ message: 'user_id and recipe_id are required' })
  }
  connection.query(
    'INSERT IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)', [user_id, recipe_id],
    function (err) {
      if (err) {
        console.error('Error in POST /favorites:', err)
        return res.status(500).send({ message: 'Error saving favorite' })
      }
      res.status(201).send({ message: 'Saved to favorites' })
    }
  )
})

// Remove a favorite
app.delete('/favorites/:userId/:recipeId', (req, res) => {
  connection.query(
    'DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?',
    [req.params.userId, req.params.recipeId],
    function (err) {
      if (err) {
        console.error('Error in DELETE /favorites:', err)
        return res.status(500).send({ message: 'Error removing favorite' })
      }
      res.send({ message: 'Removed from favorites' })
    }
  )
})

app.listen(process.env.PORT || 3000, () => {
  console.log('CORS-enabled web server listening on port 3000')
})

// export the app for vercel serverless functions
module.exports = app
