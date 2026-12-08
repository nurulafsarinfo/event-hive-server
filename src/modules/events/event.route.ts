import { Router } from 'express';
import { event_controller } from './event.controller';
import auth from '../../middleware/auth';
import validate_request from '../../middleware/validate_request';
import { create_event_validation } from './event.validation';

const router = Router();

router.post("/", auth('organizer'), validate_request(create_event_validation),  event_controller.create_event );
router.get("/", event_controller.get_all_events );
router.get("/:id", event_controller.get_single_event );
router.patch("/:id", auth('attendee', 'organizer'), event_controller.event_update );
router.delete("/:id", auth("organizer"), event_controller.delete_event )

export const events_route = router;