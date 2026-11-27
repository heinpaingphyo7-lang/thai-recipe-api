const express = require('express')
const cors = require('cors')
const mysql = require('mysql2')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

const connection = mysql.createPool(process.env.DATABASE_URL)

app.get('/', (req, res) => {
  res.send('Thai Recipe Book API')
})

// Get all recipes (for the list page)
app.get('/recipes', (req, res) => {
  connection.query(
    'SELECT * FROM recipes',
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

// Get one recipe by id (for the detail page)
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

app.listen(process.env.PORT || 3000, () => {
  console.log('CORS-enabled web server listening on port 3000')
})

// export the app for vercel serverless functions
module.exports = app
