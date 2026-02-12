const express = require('express');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const ejs = require('ejs');

dotenv.config();


const app = express();

const port = 8000;
app.use(express.json());
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));


 const users = [{
        id: 1,
        username: 'vardhan',
        password: 'vardhan',
        isAdmin: true
    },
    {
        id: 2,
        username: 'john',
        password: 'john',
        isAdmin: false
    }]

    const verifyuser = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, process.env.SECRET_KEY, (err, user) => {
            if (err) {
                return res.status(403).json('Token is not valid');
            }
            req.user = user;
            next();
        });
    } else {
        res.status(401).json('You are not authenticated');
    }
};

   app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => {
    return u.username === username && u.password === password;

    });

  if (user) {
    const accessToken = jwt.sign({ id: user.id, isAdmin: user.isAdmin }, process.env.SECRET_KEY, { expiresIn: '1h' });
    res.json({ 
        username: user.username,
        isAdmin: user.isAdmin,
        accessToken 
    });
  } else {
    res.status(400).json('Username or password is incorrect');
  }
});

app.delete('/api/users/:userId', verifyuser, (req, res) => {
    if (req.user.id === parseInt(req.params.userId) || req.user.isAdmin) {
        res.status(200).json('User has been deleted');
    } else {
        res.status(403).json('You are not allowed to delete this user');
    }
});
app.get('/vardhan', (req, res) => {
    res.render('vardhan');
});
app.get('/john', (req, res) => {
    res.render('john');
});

app.get('/api/login/:id', (req, res) => {
    const id = parseInt(req.params.id);
    if(id === 1) {
        res.redirect('/vardhan');
    }
    else if(id === 2) {
        res.redirect('/john');
    }
    else {
        res.status(404).json('User not found');
    }
});

app.post('/api/login', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        if(token) {
            let alltokens = [];
            const tokenindex = alltokens.indexOf(token);
            if(tokenindex > -1) {
                alltokens.splice(tokenindex, 1);
                res.status(200).json('User has been logged out');
                res.redirect('/');
            } else {
                res.status(400).json('Token is not valid');
            }
        } else {
            res.status(400).json('Token is not found');
        }
    } else {
        res.status(400).json('your are not logged in');
    }
})

app.get('/api/logout', (req, res) => {
    res.redirect('/'); // Redirect to the home page or login page after logout
})

app.get('/', (req, res) => {
    res.render('welcome');
}
);



            

app.listen(port, () => {
    console.log(`Server is running on port:${port}`);
});
