import express from 'express' // ES6 module - js file with exported code
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import csv from 'csv-parser'
import dayjs from 'dayjs'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

const DATA_DIR = path.join(import.meta.dirname, 'data')
// create directory and pathing to it
const WEATHER_FILE = path.join(DATA_DIR, 'weather.json')
// 
const LOG_FILE = path.join(DATA_DIR, 'weather_log.csv')

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(import.meta.dirname, 'public')))
// app.use takes all type of requests
// static content on a webpage is content that is unlikely to change while the programme is running e.g. css file for styling
// public is whrere the html, css and some js files are stores and the public folder normally refers to static files

// API to get latest weather
app.get('/api/weather', (req, res) => {
    if (!fs.existsSync(WEATHER_FILE)) return res.status(404).json({ error: 'No weather data available' })
    // if the file doesn't exist, a 400 res status will be returned. error - no weather data

        try {
        const weatherData = JSON.parse(fs.readFileSync(WEATHER_FILE, 'utf8')) //utf8 is the encoding value
        res.json(weatherData) //res.send would return a 200 status code
        // if file exists, read info from file (passing the file)
    } catch (err) {
        console.error('Error reading weather.json:', err)
        res.status(500).json({ error: 'Failed to read weather data' })
    }
})

// API to get historical weather log
app.get('/api/weather-log', (req, res) => {
    if (!fs.existsSync(LOG_FILE)) return res.status(404).json({ error: 'No weather log available' })

    const timestamps = []
    const temps = []

    fs.createReadStream(LOG_FILE)
        .pipe(csv())
        .on('data', row => {
            if (row.timestamp && row.temperature) {
                timestamps.push(row.timestamp)
                temps.push(parseFloat(row.temperature))
            }
        })
        .on('end', () => res.json({ timestamps, temps }))
        .on('error', err => {
            console.error('Error reading CSV:', err)
            res.status(500).json({ error: 'Failed to read log' })
        })
})

app.listen(PORT, () => console.log(`Server running on PORT: ${PORT}`))
