import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import {
  listConversations,
  getConversationByOrder,
  listMessages,
  sendMessage,
} from '../controllers/message.controller.js';

const router = Router();
router.use(authRequired);
router.get('/conversations', listConversations);
router.get('/conversations/by-order/:orderId', getConversationByOrder);
router.get('/conversations/:conversationId/messages', listMessages);
router.post('/conversations/:conversationId/messages', sendMessage);

export default router;
