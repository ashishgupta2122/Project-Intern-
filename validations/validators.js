const Joi = require('joi');

const name = Joi.string().min(20).max(60).required();
const address = Joi.string().max(400).allow('', null);
const password = Joi.string().min(8).max(16).pattern(new RegExp('(?=.*[A-Z])(?=.*[!@#$%^&*])')).required();
const email = Joi.string().email().required();

exports.registerValidator = (data) => Joi.object({ name, email, address, password }).validate(data);
exports.loginValidator = (data) => Joi.object({ email, password: Joi.string().required() }).validate(data);
exports.passwordChangeValidator = (data) => Joi.object({ password }).validate(data);
