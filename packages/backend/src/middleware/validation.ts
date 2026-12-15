import { NextFunction, Request, Response } from 'express';

type RequestData = Record<string, unknown>;
type ValidationErrors = Record<string, string>;

const isRequestData = (value: unknown): value is RequestData =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseNumber = (value: unknown): number | undefined => {
  if (typeof value !== 'number' && typeof value !== 'string') return undefined;
  if (typeof value === 'string' && value.trim() === '') return undefined;

  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) ? parsedValue : undefined;
};

const reject = (res: Response, errors: ValidationErrors) => {
  res.status(400).json({
    details: errors,
    error: Object.values(errors)[0]
  });
};

export const validateProductBody = (req: Request, res: Response, next: NextFunction) => {
  if (!isRequestData(req.body)) {
    reject(res, { body: 'Request body must be an object' });
    return;
  }

  const errors: ValidationErrors = {};
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const price = parseNumber(req.body.price);
  const stock = parseNumber(req.body.stock);

  if (!name) errors.name = 'Product name is required';
  if (price === undefined || price < 0) errors.price = 'Price must be a non-negative number';
  if (stock === undefined || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Stock must be a non-negative integer';
  }

  if (Object.keys(errors).length > 0) {
    reject(res, errors);
    return;
  }

  req.body.name = name;
  req.body.price = price;
  req.body.stock = stock;
  next();
};

export const validateStockUpdateBody = (req: Request, res: Response, next: NextFunction) => {
  if (!isRequestData(req.body)) {
    reject(res, { body: 'Request body must be an object' });
    return;
  }

  const stock = parseNumber(req.body.stock);
  if (stock === undefined || !Number.isInteger(stock) || stock < 0) {
    reject(res, { stock: 'Stock must be a non-negative integer' });
    return;
  }

  req.body.stock = stock;
  next();
};

export const validateProductId = (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const parsedId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(parsedId)) {
    reject(res, { id: 'Product ID must be a positive integer' });
    return;
  }

  next();
};

export const validateRegistrationBody = (req: Request, res: Response, next: NextFunction) => {
  if (!isRequestData(req.body)) {
    reject(res, { body: 'Request body must be an object' });
    return;
  }

  const errors: ValidationErrors = {};
  const firstname = typeof req.body.firstname === 'string' ? req.body.firstname.trim() : '';
  const lastname = typeof req.body.lastname === 'string' ? req.body.lastname.trim() : '';
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  const password = req.body.password;

  if (!firstname) errors.firstname = 'First name is required';
  if (!lastname) errors.lastname = 'Last name is required';
  if (username.length < 3) errors.username = 'Username must be at least 3 characters';
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    errors.password = 'Password must be at least 8 characters and contain uppercase, lowercase, and a number';
  }

  if (Object.keys(errors).length > 0) {
    reject(res, errors);
    return;
  }

  req.body.firstname = firstname;
  req.body.lastname = lastname;
  req.body.username = username;
  next();
};

export const validateLoginBody = (req: Request, res: Response, next: NextFunction) => {
  if (!isRequestData(req.body)) {
    reject(res, { body: 'Request body must be an object' });
    return;
  }

  const errors: ValidationErrors = {};
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  if (!username) errors.username = 'Username is required';
  if (typeof req.body.password !== 'string' || req.body.password.length === 0) {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    reject(res, errors);
    return;
  }

  req.body.username = username;
  next();
};
