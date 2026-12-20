import { requireObject, objectId } from "../utils/validation.utils.js";

export function validateBody(req, res, next) {
    try { requireObject(req.body); next(); }
    catch (error) { next(error); }
}
export function validateId(req, res, next) {
    try { objectId(req.params.id); next(); }
    catch (error) { next(error); }
}
