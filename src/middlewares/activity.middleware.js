import UserModel from '../models/User.js';

export const updateLastActivity = async (req, res, next) => {
    try {
        if (req.user?._id) {
            const now = new Date();

            await UserModel.findByIdAndUpdate(req.user._id, {
                last_activity_at: now
            });

            req.user.last_activity_at = now;
        }
    } catch (error) {
        console.error('No fue posible actualizar last_activity_at:', error.message);
    }

    next();
};