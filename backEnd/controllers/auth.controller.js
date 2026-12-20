import { registerUser, authenticateUser, refreshSession, logoutUser } from "../services/auth.service.js";
import { refreshCookieOptions } from "../config/security.js";

function sendAuthResponse(res, result, status = 200) {
    const { refreshToken, user, accessToken } = result;
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);
    res.status(status).json({ user, accessToken });
}

export async function register(req, res, next) {
    try { sendAuthResponse(res, await registerUser(req.body), 201); }
    catch (error) { next(error); }
}
export async function login(req, res, next) {
    try { sendAuthResponse(res, await authenticateUser(req.body)); }
    catch (error) { next(error); }
}
export async function refresh(req, res, next) {
    try { sendAuthResponse(res, await refreshSession(req.cookies.refreshToken)); }
    catch (error) { next(error); }
}
export async function logout(req, res, next) {
    try {
        await logoutUser(req.cookies.refreshToken);
        const { maxAge, ...options } = refreshCookieOptions;
        res.clearCookie("refreshToken", options);
        res.status(204).end();
    } catch (error) { next(error); }
}
