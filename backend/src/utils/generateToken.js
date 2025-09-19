import JWT from "jsonwebtoken";

function createTokenForEntity(entity) {
  const payload = {
    _id: entity._id,
    name: entity.name,
    email: entity.email,
  };
  const token = JWT.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  return token;
}
function createTokenForAdmin(entity) {
  const payload = {
    name: entity.name,
    email: entity.email,
  };
  const token = JWT.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  return token;
}

function validateToken(token) {
  const payload = JWT.verify(token, process.env.JWT_SECRET);
  return payload;
}

export { createTokenForEntity,createTokenForAdmin, validateToken };

