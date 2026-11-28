const express = require('express')
const cors = require('cors')
const mysql = require('mysql2')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

// A pool reconnects automatically if TiDB closes an idle connection
const connection = mysql.createPool(process.env.DATABASE_URL)

// Checks that the request body has every field we need.
// Returns an error message, or null if everything is OK.
function checkRecipe(body) {
  const required = ['name', 'cook_time', 'level', 'description', 'ingredients', 'steps']
  for (const field of required) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `Missing field: ${field}`
    }
  }
  if (!['Easy', 'Medium', 'Hard'].includes(body.level)) {
    return 'level must be Easy, Medium or Hard'
  }
  if (isNaN(parseInt(body.cook_time))) {
    return 'cook_time must be a number'
  }
  return null
}

app.get('/', (req, res) => {
  res.send('Thai Recipe Book API')
})

// READ: get all recipes (newest first)
app.get('/recipes', (req, res) => {
  connection.query(
    'SELECT * FROM recipes ORDER BY id DESC',
    function (err, results, fields) {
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
  const id = req.params.id
  connection.query(
    'SELECT * FROM recipes WHERE id = ?', [id],
    function (err, results, fields) {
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

// CREATE: add a new recipe
app.post('/recipes', (req, res) => {
  const error = checkRecipe(req.body)
  if (error) {
    return res.status(400).send({ message: error })
  }
  connection.query(
    'INSERT INTO `recipes` (`name`, `cook_time`, `level`, `description`, `ingredients`, `steps`, `image`) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.body.name, parseInt(req.body.cook_time), req.body.level, req.body.description,
      req.body.ingredients, req.body.steps, req.body.image || ''],
    function (err, results, fields) {
      if (err) {
        console.error('Error in POST /recipes:', err)
        res.status(500).send({ message: 'Error adding recipe' })
      } else {
        res.status(201).send({ message: 'Recipe added', id: results.insertId })
      }
    }
  )
})

// UPDATE: change an existing recipe
app.put('/recipes/:id', (req, res) => {
  const error = checkRecipe(req.body)
  if (error) {
    return res.status(400).send({ message: error })
  }
  connection.query(
    'UPDATE `recipes` SET `name`=?, `cook_time`=?, `level`=?, `description`=?, `ingredients`=?, `steps`=?, `image`=? WHERE id = ?',
    [req.body.name, parseInt(req.body.cook_time), req.body.level, req.body.description,
      req.body.ingredients, req.body.steps, req.body.image || '', req.params.id],
    function (err, results, fields) {
      if (err) {
        console.error('Error in PUT /recipes/:id:', err)
        res.status(500).send({ message: 'Error updating recipe' })
      } else if (results.affectedRows === 0) {
        res.status(404).send({ message: 'Recipe not found' })
      } else {
        res.send({ message: 'Recipe updated' })
      }
    }
  )
})

// DELETE: remove a recipe
app.delete('/recipes/:id', (req, res) => {
  connection.query(
    'DELETE FROM `recipes` WHERE id = ?', [req.params.id],
    function (err, results, fields) {
      if (err) {
        console.error('Error in DELETE /recipes/:id:', err)
        res.status(500).send({ message: 'Error deleting recipe' })
      } else if (results.affectedRows === 0) {
        res.status(404).send({ message: 'Recipe not found' })
      } else {
        res.send({ message: 'Recipe deleted' })
      }
    }
  )
})

app.listen(process.env.PORT || 3000, () => {
  console.log('CORS-enabled web server listening on port 3000')
})

// export the app for vercel serverless functions
module.exports = app
