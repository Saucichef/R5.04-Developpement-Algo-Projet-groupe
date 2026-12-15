const {
  validateLoginBody,
  validateProductBody,
  validateProductId,
  validateRegistrationBody,
  validateStockUpdateBody
} = require('./validation');

const runValidation = (middleware, { body = {}, params = {} } = {}) => {
  const req = { body, params };
  const res = {
    json: jest.fn(),
    status: jest.fn()
  };
  res.status.mockReturnValue(res);
  const next = jest.fn();

  middleware(req, res, next);
  return { next, req, res };
};

test('validates and normalizes product input', () => {
  const { next, req, res } = runValidation(validateProductBody, {
    body: { name: '  Desk  ', price: '12.5', stock: '4' }
  });

  expect(next).toHaveBeenCalledTimes(1);
  expect(res.status).not.toHaveBeenCalled();
  expect(req.body).toEqual({ name: 'Desk', price: 12.5, stock: 4 });
});

test.each([
  [null, { body: 'Request body must be an object' }],
  [{ name: '  ', price: 5, stock: 1 }, { name: 'Product name is required' }],
  [{ name: 'Desk', price: 'nope', stock: 1 }, { price: 'Price must be a non-negative number' }],
  [{ name: 'Desk', price: 5, stock: 1.5 }, { stock: 'Stock must be a non-negative integer' }],
  [
    { name: 'Desk', price: -1, stock: -1 },
    {
      price: 'Price must be a non-negative number',
      stock: 'Stock must be a non-negative integer'
    }
  ]
])('rejects invalid product input %#', (body, details) => {
  const { next, res } = runValidation(validateProductBody, { body });

  expect(next).not.toHaveBeenCalled();
  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({ details, error: Object.values(details)[0] });
});

test('validates and normalizes stock updates', () => {
  const { next, req } = runValidation(validateStockUpdateBody, { body: { stock: '0' } });

  expect(next).toHaveBeenCalledTimes(1);
  expect(req.body.stock).toBe(0);

  const invalid = runValidation(validateStockUpdateBody, { body: { stock: '1.2' } });
  expect(invalid.next).not.toHaveBeenCalled();
  expect(invalid.res.status).toHaveBeenCalledWith(400);
});

test('accepts only positive safe integer product IDs', () => {
  const valid = runValidation(validateProductId, { params: { id: '12' } });
  expect(valid.next).toHaveBeenCalledTimes(1);

  for (const id of ['0', '-1', '1.5', '9007199254740992']) {
    const invalid = runValidation(validateProductId, { params: { id } });
    expect(invalid.next).not.toHaveBeenCalled();
    expect(invalid.res.status).toHaveBeenCalledWith(400);
  }
});

test('validates and normalizes user registration input', () => {
  const { next, req, res } = runValidation(validateRegistrationBody, {
    body: {
      firstname: ' Ada ',
      lastname: ' Lovelace ',
      password: 'StrongPass1',
      username: ' ada '
    }
  });

  expect(next).toHaveBeenCalledTimes(1);
  expect(res.status).not.toHaveBeenCalled();
  expect(req.body).toEqual({
    firstname: 'Ada',
    lastname: 'Lovelace',
    password: 'StrongPass1',
    username: 'ada'
  });
});

test('rejects incomplete or weak user registration input', () => {
  const { next, res } = runValidation(validateRegistrationBody, {
    body: { firstname: '', lastname: '', password: 'weak', username: 'ab' }
  });

  expect(next).not.toHaveBeenCalled();
  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json.mock.calls[0][0].details).toEqual({
    firstname: 'First name is required',
    lastname: 'Last name is required',
    password: 'Password must be at least 8 characters and contain uppercase, lowercase, and a number',
    username: 'Username must be at least 3 characters'
  });
});

test('requires a username and password for login without imposing registration rules', () => {
  const valid = runValidation(validateLoginBody, {
    body: { password: 'x', username: ' ada ' }
  });
  expect(valid.next).toHaveBeenCalledTimes(1);
  expect(valid.req.body.username).toBe('ada');

  const invalid = runValidation(validateLoginBody, { body: { password: '', username: ' ' } });
  expect(invalid.next).not.toHaveBeenCalled();
  expect(invalid.res.status).toHaveBeenCalledWith(400);
});
