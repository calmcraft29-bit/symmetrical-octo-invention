const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const Client = require('../models/Client');

const getClientProjects = async (req, res) => {
  try {
    // Find the client record for this user
    const client = await Client.findOne({ clientUserId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client profile not found' });
    }

    const projects = await Project.find({ clientId: client._id })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    console.error('Get client projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getClientInvoices = async (req, res) => {
  try {
    // Find the client record for this user
    const client = await Client.findOne({ clientUserId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client profile not found' });
    }

    const invoices = await Invoice.find({ clientId: client._id })
      .populate('projectId', 'name')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    console.error('Get client invoices error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getClientInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the client record for this user
    const client = await Client.findOne({ clientUserId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client profile not found' });
    }

    const invoice = await Invoice.findOne({ _id: id, clientId: client._id })
      .populate('projectId', 'name')
      .populate('userId', 'name email');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    console.error('Get client invoice error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const downloadClientInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the client record for this user
    const client = await Client.findOne({ clientUserId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client profile not found' });
    }

    const invoice = await Invoice.findOne({ _id: id, clientId: client._id })
      .populate('clientId', 'name email')
      .populate('projectId', 'name')
      .populate('userId', 'name email');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Use the same PDF generation logic as in invoiceController
    const PDFLib = require('pdf-lib');
    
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

    // From info
    page.drawText('From:', {
      x: 350,
      y: height - 160,
      size: fontSize,
    });

    page.drawText(invoice.userId.name, {
      x: 350,
      y: height - 180,
      size: fontSize,
    });

    page.drawText(invoice.userId.email, {
      x: 350,
      y: height - 200,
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
    console.error('Download client invoice error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getClientDashboard = async (req, res) => {
  try {
    // Find the client record for this user
    const client = await Client.findOne({ clientUserId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client profile not found' });
    }

    const totalProjects = await Project.countDocuments({ clientId: client._id });
    const activeProjects = await Project.countDocuments({ clientId: client._id, status: 'active' });
    const completedProjects = await Project.countDocuments({ clientId: client._id, status: 'completed' });

    const totalInvoices = await Invoice.countDocuments({ clientId: client._id });
    const paidInvoices = await Invoice.countDocuments({ clientId: client._id, status: 'paid' });
    const unpaidInvoices = await Invoice.countDocuments({ clientId: client._id, status: 'unpaid' });

    const invoices = await Invoice.find({ clientId: client._id });
    const totalAmount = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const paidAmount = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
    const unpaidAmount = invoices
      .filter(inv => inv.status === 'unpaid')
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    res.json({
      stats: {
        totalProjects,
        activeProjects,
        completedProjects,
        totalInvoices,
        paidInvoices,
        unpaidInvoices,
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        paidAmount: parseFloat(paidAmount.toFixed(2)),
        unpaidAmount: parseFloat(unpaidAmount.toFixed(2))
      },
      clientInfo: {
        name: client.name,
        email: client.email
      }
    });
  } catch (error) {
    console.error('Get client dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getClientProjects,
  getClientInvoices,
  getClientInvoice,
  downloadClientInvoice,
  getClientDashboard
};
