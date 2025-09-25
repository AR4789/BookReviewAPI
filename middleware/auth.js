const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/config');

module.exports = function(req, res, next){
  const auth = req.headers['authorization'];
  if(!auth) return res.status(401).json({ error: 'No authorization header' });
  const parts = auth.split(' ');
  if(parts.length !== 2) return res.status(401).json({ error: 'Malformed Authorization header' });
  const scheme = parts[0];
  const token = parts[1];
  if(!/^Bearer$/i.test(scheme)) return res.status(401).json({ error: 'Malformed Authorization header' });

  try{
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded; // contains id and email
    next();
  } catch(err){
    return res.status(401).json({ error: 'Invalid token', details: err.message });
  }
};
