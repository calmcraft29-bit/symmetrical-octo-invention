const Project = require('../models/Project');
const Client = require('../models/Client');

const getProjects = async (req, res) => {
  try {
    const { clientId, status } = req.query;
    let query = { userId: req.user._id };

    if (clientId) query.clientId = clientId;
    if (status) query.status = status;

    const projects = await Project.find(query)
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createProject = async (req, res) => {
  try {
    const { name, description, startDate, endDate, clientId, rate } = req.body;

    // Check plan limits
    const projectCount = await Project.countDocuments({ userId: req.user._id });
    if (projectCount >= req.planLimits.maxProjects) {
      return res.status(403).json({ 
        message: 'Project limit reached. Upgrade to paid plan for unlimited projects.' 
      });
    }

    // Verify client belongs to user
    const client = await Client.findOne({ _id: clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const project = new Project({
      name,
      description,
      startDate,
      endDate,
      clientId,
      userId: req.user._id,
      rate: rate || req.user.hourlyRate
    });

    await project.save();
    await project.populate('clientId', 'name email');

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, status, startDate, endDate, rate } = req.body;

    const project = await Project.findOne({ _id: id, userId: req.user._id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.name = name || project.name;
    project.description = description || project.description;
    project.status = status || project.status;
    project.startDate = startDate || project.startDate;
    project.endDate = endDate || project.endDate;
    project.rate = rate || project.rate;

    await project.save();
    await project.populate('clientId', 'name email');

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({ _id: id, userId: req.user._id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Project.findByIdAndDelete(id);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({ _id: id, userId: req.user._id })
      .populate('clientId', 'name email');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getProject
};
