const Invoice = require('../models/Invoice');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Client = require('../models/Client');
const PDFLib = require('pdf-lib');

const getInvoices = async (req, res) => {
  try {
    const { status, clientId } = req.query;
    let query = { userId: req.user._id };

    if (status) query.status = status;
    if (clientId) query.clientId = clientId;

    const invoices = await Invoice.find(query)
      .populate('clientId', 'name email')
      .populate('projectId', 'name')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createInvoice = async (req, res) => {
  try {
    const { projectId, taskIds, dueDate, notes } = req.body;

    // Verify project belongs to user
    const project = await Project.findOne({ _id: projectId, userId: req.user._id })
      .populate('clientId');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get tasks
    const tasks = await Task.find({ 
      _id: { $in: taskIds }, 
      projectId: projectId,
      assignedTo: req.user._id 
    });

    if (tasks.length === 0) {
      return res.status(400).json({ message: 'No valid tasks found' });
    }

    // Calculate totals
    let totalHours = 0;
    const invoiceTasks = tasks.map(task => {
      const hours = task.timeSpent / 60; // Convert minutes to hours
      totalHours += hours;
      return {
        taskId: task._id,
        name: task.name,
        hours: parseFloat(hours.toFixed(2)),
        rate: project.rate,
        total: parseFloat((hours * project.rate).toFixed(2))
      };
    });

    const totalAmount = parseFloat((totalHours * project.rate).toFixed(2));

    const invoice = new Invoice({
      clientId: project.clientId._id,
      projectId: project._id,
      userId: req.user._id,
      tasks: invoiceTasks,
      totalHours: parseFloat(totalHours.toFixed(2)),
      hourlyRate: project.rate,
      totalAmount,
      dueDate,
      notes
    });

    await invoice.save();
    await invoice.populate(['clientId', 'projectId']);

    res.status(201).json({
      message: 'Invoice created successfully',
      invoice
    });
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateInvoiceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const invoice = await Invoice.findOne({ _id: id, userId: req.user._id });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    invoice.status = status;
    if (status === 'paid') {
      invoice.paidDate = new Date();
    } else {
      invoice.paidDate = null;
    }

    await invoice.save();

    res.json({
      message: 'Invoice status updated successfully',
      invoice
    });
  } catch (error) {
    console.error('Update invoice status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const generateInvoicePDF = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findOne({ _id: id, userId: req.user._id })
      .populate('clientId', 'name email')
      .populate('projectId', 'name')
      .populate('userId', 'name email');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Create PDF
    const pdfDoc = await PDFLib.PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    const { width, height } = page.getSize();

    // Add content to PDF
    const fontSize = 12;
    const titleFontSize = 18;
    
    page.drawText('INVOICE', {
      x: 50,
      y: height - 50,
      size: titleFontSize,
    });

    page.drawText(`Invoice #: ${invoice.invoiceNumber}`, {
      x: 50,
      y: height - 80,
      size: fontSize,
    });

    page.drawText(`Date: ${invoice.issueDate.toDateString()}`, {
      x: 50,
      y: height - 100,
      size: fontSize,
    });

    page.drawText(`Due Date: ${invoice.dueDate.toDateString()}`, {
      x: 50,
      y: height - 120,
      size: fontSize,
    });

    // Client info
    page.drawText('Bill To:', {
      x: 50,
      y: height - 160,
      size: fontSize,
    });

    page.drawText(invoice.clientId.name, {
      x: 50,
      y: height - 180,
      size: fontSize,
    });

    page.drawText(invoice.clientId.email, {
      x: 50,
      y: height - 200,
      size: fontSize,
    });

    // Project info
    page.drawText(`Project: ${invoice.projectId.name}`, {
      x: 50,
      y: height - 240,
      size: fontSize,
    });

    // Tasks table header
    let yPosition = height - 280;
    page.drawText('Task', { x: 50, y: yPosition, size: fontSize });
    page.drawText('Hours', { x: 300, y: yPosition, size: fontSize });
    page.drawText('Rate', { x: 380, y: yPosition, size: fontSize });
    page.drawText('Total', { x: 460, y: yPosition, size: fontSize });

    // Tasks
    yPosition -= 20;
    invoice.tasks.forEach(task => {
      page.drawText(task.name, { x: 50, y: yPosition, size: fontSize });
      page.drawText(task.hours.toString(), { x: 300, y: yPosition, size: fontSize });
      page.drawText(`$${task.rate}`, { x: 380, y: yPosition, size: fontSize });
      page.drawText(`$${task.total}`, { x: 460, y: yPosition, size: fontSize });
      yPosition -= 20;
    });

    // Total
    yPosition -= 20;
    page.drawText(`Total Hours: ${invoice.totalHours}`, {
      x: 300,
      y: yPosition,
      size: fontSize,
    });

    yPosition -= 20;
    page.drawText(`Total Amount: $${invoice.totalAmount}`, {
      x: 300,
      y: yPosition,
      size: fontSize,
    });

    if (invoice.notes) {
      yPosition -= 40;
      page.drawText('Notes:', { x: 50, y: yPosition, size: fontSize });
      yPosition -= 20;
      page.drawText(invoice.notes, { x: 50, y: yPosition, size: fontSize });
    }

    const pdfBytes = await pdfDoc.save();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);
    res.send(Buffer.from(pdfBytes));

  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findOne({ _id: id, userId: req.user._id })
      .populate('clientId', 'name email')
      .populate('projectId', 'name');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findOne({ _id: id, userId: req.user._id });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    await Invoice.findByIdAndDelete(id);

    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getInvoices,
  createInvoice,
  updateInvoiceStatus,
  generateInvoicePDF,
  getInvoice,
  deleteInvoice
};
