import express, { json } from 'express';
const app = express();
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { createClient } from 'redis' // to use redis we need to import the createclient class from redis
dotenv.config();
const port = 3000;
const client = createClient({
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT, 10)
    }
}); // using it by creating object/instance of the class and connecting to my redis server

client.on('error', (err) => {
    console.log('Redis Client Error', err); //redis sanga connnect garda error ayo bhane console ma dekhaucha
})
await client.connect(); //finally redis ko server sanga connect garne

app.get('/', (req, res) => {
    res.send("hello world");
})

app.get('/weatherdata', async (req, res) => {
    const cachekey = "weather:kathmandu";
    try {
        const cacheddatavalue = await client.get(cachekey);// checking if the data is already present in redis cache with the key weather:kathmandu
        if (cacheddatavalue) {
            console.log("cache hit")
            return res.send(JSON.parse(cacheddatavalue))
        }
        else {
            console.log('cache miss');
            const fetchdata = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=kathmandu&appid=${process.env.weatherkey}`); //returns  response objects so first convert into json object
            const fetchedjsondata = await fetchdata.json(); //converted into json object
            await client.setEx(cachekey,30, JSON.stringify(fetchedjsondata)) // storing the fetched data(by firstly converting the json object into string) into redis cache with key weather:kathmandu
            return res.send(fetchedjsondata)
        }
    }
    catch (err) {
        console.log(err)
    }
})
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});