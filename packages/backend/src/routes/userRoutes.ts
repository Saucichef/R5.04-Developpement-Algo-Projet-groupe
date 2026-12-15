const express = require('express');

import { findSimilarUsernames, getAllUsers, loginUser, registerUser } from '../controllers/userController';
import { auth } from '../middleware/auth';
import { validateLoginBody, validateRegistrationBody } from '../middleware/validation';

const router = express.Router();

router.post('/register', validateRegistrationBody, registerUser);
router.post('/login', validateLoginBody, loginUser);

router.get('/users', auth, getAllUsers);
router.get('/similar-usernames', auth, findSimilarUsernames);

const userRoutes = router;
export default userRoutes;
