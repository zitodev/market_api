require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path')


const cookieParser = require('cookie-parser');
const swaggerUI = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const limiter = require('./config/rateLimit');
const errorHandler = require('./middlewares/errorMiddleware');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoute');
const productRoutes = require('./routes/productRoute');


app.use(express.json());
app.use(limiter);
app.use(errorHandler);
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));


const PORT = process.env.PORT || 3000;


app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);




connectDB().then(()=>{  
    app.listen(PORT, ()=>{
        console.log(`Server running on port ${PORT}`);
    })
}).catch((error)=>{
    console.error('Failed to connect to the server:', error.message);
});


