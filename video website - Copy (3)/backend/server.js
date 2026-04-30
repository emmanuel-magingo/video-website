const express = require('express');
const fs = require('fs');
const cors = require('cors');
const multer = require('multer');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('../')); // serve frontend + uploaded videos

// Multer setup for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, './uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// ----------------- USERS -----------------
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  fs.readFile('./users.json', 'utf8', (err, data) => {
    if(err) return res.status(500).send('Server error');
    const users = JSON.parse(data);
    const user = users.find(u => u.username === username && u.password === password);
    if(user) res.json({ success: true, userId: user.id });
    else res.json({ success: false });
  });
});

// ----------------- VIDEOS -----------------
app.get('/videos', (req, res) => {
  fs.readFile('./videos.json', 'utf8', (err, data) => {
    if(err) return res.status(500).send('Server error');
    res.json(JSON.parse(data));
  });
});

// Like video
app.post('/videos/:id/like', (req, res) => {
  fs.readFile('./videos.json', 'utf8', (err, data) => {
    let videos = JSON.parse(data);
    const video = videos.find(v => v.id == req.params.id);
    if(video){
      video.likes++;
      fs.writeFile('./videos.json', JSON.stringify(videos,null,2), ()=>res.json(video));
    } else res.status(404).send('Video not found');
  });
});

// Add comment
app.post('/videos/:id/comment', (req,res) => {
  const { user, text } = req.body;
  fs.readFile('./videos.json', 'utf8', (err, data) => {
    let videos = JSON.parse(data);
    const video = videos.find(v => v.id == req.params.id);
    if(video){
      video.comments.push({ user, text, date: new Date() });
      fs.writeFile('./videos.json', JSON.stringify(videos,null,2), ()=>res.json(video.comments));
    } else res.status(404).send('Video not found');
  });
});

// Upload video
app.post('/upload', upload.single('video'), (req, res) => {
  const { title, description } = req.body;
  const file = req.file;
  fs.readFile('./videos.json', 'utf8', (err, data) => {
    let videos = JSON.parse(data);
    const newVideo = {
      id: videos.length + 1,
      title,
      description,
      src: 'uploads/' + file.filename,
      thumb: "thumb-default.jpg",
      likes: 0,
      comments: []
    };
    videos.push(newVideo);
    fs.writeFile('./videos.json', JSON.stringify(videos,null,2), ()=>res.json(newVideo));
  });
});

app.listen(PORT, ()=>console.log(`Server running on port ${PORT}`));