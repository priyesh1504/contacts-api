const express = require('express');
const router = express.Router();
const {
    createContact,
    listContacts,
    searchContacts,
    getContact,
    updateContact,
    deleteContact
} = require('../controllers/contactController');
const { protect } = require('../middleware/auth');
const { validate, validateQuery } = require('../middleware/validate');
const {
    createContactSchema,
    updateContactSchema,
    searchContactsSchema,
    listContactsSchema
} = require('../validators/contactValidator');

router.use(protect);
router.post('/', validate(createContactSchema), createContact);
router.get('/', validateQuery(listContactsSchema), listContacts);
router.get('/search', validateQuery(searchContactsSchema), searchContacts);
router.get('/:id', getContact);
router.patch('/:id', validate(updateContactSchema), updateContact);
router.delete('/:id', deleteContact);

module.exports = router;