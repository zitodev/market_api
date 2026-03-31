const jwt = require("jsonwebtoken");

const accessToken = (id) => {

  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "10m" }
  );

};

const refreshToken =(id)=>{

return  jwt.sign(
  {id}, process.env.JWT_REFRESH_SECRET, 
{expiresIn: "7d"});
}

module.exports = { accessToken, refreshToken };