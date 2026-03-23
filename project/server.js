const express=require('express');
const app=express();
require('dotenv').config();
const PORT= process.env.PORT || 4000;
 
app.get('/',(req,res)=>{
    res.send('Home Page!');
})

app.listen(PORT,()=>{
    console.log(`App running on port :${PORT}`);
})
