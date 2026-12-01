import { getProjectDetails } from '../models/projects.js';
import {
    addProjectVolunteer,
    removeProjectVolunteer
} from '../models/volunteers.js';

const getExistingProjectId = async (projectId) => {
    if (!/^\d+$/.test(String(projectId))) {
        const error = new Error('Service project not found.');
        error.status = 404;
        throw error;
    }

    const project = await getProjectDetails(projectId);
    if (!project) {
        const error = new Error('Service project not found.');
        error.status = 404;
        throw error;
    }

    return project.project_id;
};

const processAddProjectVolunteer = async (req, res) => {
    const projectId = await getExistingProjectId(req.params.projectId);
    const userId = req.session.user.user_id;
    const wasAdded = await addProjectVolunteer(userId, projectId);

    req.flash('success', wasAdded
        ? 'You are now volunteering for this project.'
        : 'You are already volunteering for this project.');
    res.redirect(`/project/${projectId}`);
};

const removeVolunteer = async (req, res, redirectPath) => {
    const projectId = await getExistingProjectId(req.params.projectId);
    const wasRemoved = await removeProjectVolunteer(req.session.user.user_id, projectId);

    req.flash('success', wasRemoved
        ? 'You have been removed as a volunteer for this project.'
        : 'You were not signed up for this project.');
    res.redirect(redirectPath(projectId));
};

const processRemoveProjectVolunteer = (req, res) =>
    removeVolunteer(req, res, (projectId) => `/project/${projectId}`);

const processRemoveProjectVolunteerFromDashboard = (req, res) =>
    removeVolunteer(req, res, () => '/dashboard');

export {
    processAddProjectVolunteer,
    processRemoveProjectVolunteer,
    processRemoveProjectVolunteerFromDashboard
};
