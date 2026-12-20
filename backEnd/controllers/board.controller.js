import * as boardService from "../services/board.service.js";

export async function createBoard(req, res, next) {
    try { res.status(201).json(await boardService.createBoard(req.body, req.auth)); }
    catch (error) { next(error); }
}
export async function getBoards(req, res, next) {
    try { res.json(await boardService.getBoards(req.auth)); }
    catch (error) { next(error); }
}
export async function getBoard(req, res, next) {
    try { res.json(await boardService.getMemberBoard(req.params.id, req.auth)); }
    catch (error) { next(error); }
}
export async function addMember(req, res, next) {
    try { res.json(await boardService.addMember(req.params.id, req.body, req.auth)); }
    catch (error) { next(error); }
}
export async function getBoardStats(req, res, next) {
    try { res.json(await boardService.getBoardStats(req.params.id, req.auth)); }
    catch (error) { next(error); }
}
