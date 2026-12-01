import db from './db.js';

const addProjectVolunteer = async (userId, projectId) => {
    const result = await db.query(`
        INSERT INTO public.project_volunteer (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
        RETURNING project_id;
    `, [userId, projectId]);

    return result.rows.length > 0;
};

const removeProjectVolunteer = async (userId, projectId) => {
    const result = await db.query(`
        DELETE FROM public.project_volunteer
        WHERE user_id = $1 AND project_id = $2
        RETURNING project_id;
    `, [userId, projectId]);

    return result.rows.length > 0;
};

const getVolunteerProjectsByUserId = async (userId) => {
    const result = await db.query(`
        SELECT
            p.project_id,
            p.title,
            p.project_date AS date,
            TO_CHAR(p.project_date, 'FMMonth FMDD, YYYY') AS formatted_date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM public.project_volunteer AS volunteer
        INNER JOIN public.project AS p
            ON p.project_id = volunteer.project_id
        INNER JOIN public.organization AS o
            ON o.organization_id = p.organization_id
        WHERE volunteer.user_id = $1
        ORDER BY p.project_date ASC, p.project_id ASC;
    `, [userId]);

    return result.rows;
};

const hasProjectVolunteer = async (userId, projectId) => {
    const result = await db.query(`
        SELECT 1
        FROM public.project_volunteer
        WHERE user_id = $1 AND project_id = $2;
    `, [userId, projectId]);

    return result.rowCount > 0;
};

export { addProjectVolunteer, removeProjectVolunteer, getVolunteerProjectsByUserId, hasProjectVolunteer };
