// const express = require('express')
// const fs = require('fs')
// const app = express()
// const PORT = process.env.PORT || 3000

// app.get('/', (req, res, next) => {
//     res.sendFile(__dirname + "/index.html");
// })

// app.get('/video', (req, res, next) => {
//     const range = req.headers.range
//     if (!range) {
//         return res.status(400).send("Requires Range header")
//     }

//     const videoPath = 'video.mp4'
//     const videoSize = fs.statSync(videoPath).size
//     const CHUNK_SIZE = 10 ** 6 // 1MB
//     const start = Number(range.replace(/\D/g, ""))
//     const end = Math.min(start + CHUNK_SIZE, videoSize - 1)
//     const contentLength = end - start + 1
//     const headers = {
//         "Content-Range": `bytes ${start}-${end}/${videoSize}`,
//         "Accept-Ranges": "bytes",
//         "Content-Length": contentLength,
//         "Content-Type": "video/mp4"
//     }

//     res.writeHead(206, headers)
//     const videoStream = fs.createReadStream(videoPath, { start, end })
//     videoStream.pipe(res)
// })

// app.listen(PORT, () => {
//     console.log("App running on port " + PORT)
// })

//-----------------------------------

import express from "express";
import fetch from "node-fetch"; // npm install node-fetch@2
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  const __dirname = path.resolve();
  res.sendFile(__dirname + "/index.html");
});

app.get("/video", async (req, res) => {
  try {
    const range = req.headers.range;
    if (!range) {
      return res.status(400).send("Requires Range header");
    }

    // 🔗 Replace with your actual CDN URL
    const cdnUrl =
      "https://cdn.linh98.site/4%2Fpublic%2F1755685695777_d4f08ff5-3cdc-43e5-b9e3-a8b840c3110e";

    // Fetch video from CDN with Range header
    const cdnRes = await fetch(cdnUrl, {
      headers: {
        Range: range,
      },
    });

    if (!cdnRes.ok && cdnRes.status !== 206) {
      return res.status(cdnRes.status).send("Error fetching video from CDN");
    }

    //     const videoPath = 'video.mp4'
    //     const videoSize = fs.statSync(videoPath).size
    //     const CHUNK_SIZE = 10 ** 6 // 1MB
    //     const start = Number(range.replace(/\D/g, ""))
    //     const end = Math.min(start + CHUNK_SIZE, videoSize - 1)
    //     const contentLength = end - start + 1
    //     const headers = {
    //         "Content-Range": `bytes ${start}-${end}/${videoSize}`,
    //         "Accept-Ranges": "bytes",
    //         "Content-Length": contentLength,
    //         "Content-Type": "video/mp4"
    //     }

    // Forward important headers from CDN → client
    res.writeHead(cdnRes.status, {
      "Content-Range": cdnRes.headers.get("content-range"),
      "Accept-Ranges": cdnRes.headers.get("accept-ranges") || "bytes",
      "Content-Length": cdnRes.headers.get("content-length"),
      "Content-Type": cdnRes.headers.get("content-type") || "video/mp4",
    });

    // Stream CDN response directly to client
    cdnRes.body.pipe(res);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.listen(PORT, () => {
  console.log("App running on port " + PORT);
});
