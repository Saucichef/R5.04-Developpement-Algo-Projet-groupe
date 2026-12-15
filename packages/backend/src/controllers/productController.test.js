const db = require('../db/database').default;
const productController = require('./productController');

jest.mock('../db/database', () => ({
  __esModule: true,
  default: {
    getDb: jest.fn()
  }
}));

const createResponse = () => {
  const res = {
    json: jest.fn(),
    status: jest.fn()
  };
  res.status.mockReturnValue(res);
  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
});

test('getAllProducts returns products with comparison data', async () => {
  const products = [
    { avgPrice: 35, cheaperCount: 1, id: 1, price: 20 },
    { avgPrice: 35, cheaperCount: 2, id: 2, price: 50 }
  ];
  const all = jest.fn((query, values, callback) => callback(null, products));
  const get = jest.fn();
  db.getDb.mockReturnValue({
    all,
    get
  });
  const res = createResponse();

  productController.getAllProducts({}, res);

  expect(all).toHaveBeenCalledTimes(1);
  expect(all.mock.calls[0][0]).toContain('COUNT(price) OVER');
  expect(all.mock.calls[0][0]).toContain('AVG(price) OVER');
  expect(get).not.toHaveBeenCalled();
  expect(res.json).toHaveBeenCalledWith({
    data: products,
    message: 'success'
  });
});

test('getAllProducts returns an error when the initial query fails', async () => {
  const res = createResponse();
  db.getDb.mockReturnValue({
    all: jest.fn((query, values, callback) => callback(new Error('read failed')))
  });

  productController.getAllProducts({}, res);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({ error: 'read failed' });
});

test('createProduct inserts a product and handles database errors', () => {
  const run = jest.fn(function (query, values, callback) {
    callback.call({ lastID: 4 }, null);
  });
  db.getDb.mockReturnValue({ run });
  const res = createResponse();
  const product = { name: 'Desk', price: 50, stock: 3 };

  productController.createProduct({ body: product }, res);

  expect(run.mock.calls[0][1]).toEqual(['Desk', 50, 3]);
  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith({ id: 4, ...product });

  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  res.status.mockClear();
  res.json.mockClear();
  db.getDb.mockReturnValue({
    run: jest.fn((query, values, callback) => callback(new Error('insert failed')))
  });
  productController.createProduct({ body: product }, res);
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({ error: 'Error creating product' });
  errorSpy.mockRestore();
});

test('getProduct returns a product and forwards query failures', () => {
  const res = createResponse();
  db.getDb.mockReturnValue({
    get: jest.fn((query, values, callback) => callback(null, { id: 2, name: 'Book' }))
  });

  productController.getProduct({ params: { id: '2' } }, res);
  expect(res.json).toHaveBeenCalledWith({ data: { id: 2, name: 'Book' }, message: 'success' });

  res.status.mockClear();
  res.json.mockClear();
  db.getDb.mockReturnValue({
    get: jest.fn((query, values, callback) => callback(new Error('read failed')))
  });
  productController.getProduct({ params: { id: '2' } }, res);
  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({ error: 'read failed' });
});

test('updateStock updates existing products and handles errors and missing IDs', () => {
  const res = createResponse();
  db.getDb.mockReturnValue({
    run: jest.fn(function (query, values, callback) {
      callback.call({ changes: 1 }, null);
    })
  });

  productController.updateStock({ body: { stock: 9 }, params: { id: '2' } }, res);
  expect(res.json).toHaveBeenCalledWith({ success: true });

  res.status.mockClear();
  res.json.mockClear();
  db.getDb.mockReturnValue({
    run: jest.fn(function (query, values, callback) {
      callback.call({ changes: 0 }, null);
    })
  });
  productController.updateStock({ body: { stock: 9 }, params: { id: '99' } }, res);
  expect(res.status).toHaveBeenCalledWith(404);
  expect(res.json).toHaveBeenCalledWith({ error: 'Product not found' });

  res.status.mockClear();
  res.json.mockClear();
  db.getDb.mockReturnValue({
    run: jest.fn((query, values, callback) => callback(new Error('update failed')))
  });
  productController.updateStock({ body: { stock: 9 }, params: { id: '2' } }, res);
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({ error: 'Failed to update stock' });
});
