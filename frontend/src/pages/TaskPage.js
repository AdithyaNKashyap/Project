import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "./TaskPage.css";
import "../styles/taskForm.css";

const TaskPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
    dueTime: ""
  });

  const handleShow = () => setShowModal(true);
  const handleClose = () => setShowModal(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission here
    console.log("Form submitted:", formData);
    // Add your API call or state management logic here
    handleClose();
  };

  return (
    <div className="page-container">
      <h2 className="mb-4">Tasks</h2>

      <Button variant="primary" onClick={handleShow}>
        + Add Task
      </Button>

      <Modal
        show={showModal}
        onHide={handleClose}
        fullscreen
        className="task-form-modal"
        contentClassName="h-100"
        dialogClassName="m-0"
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New Task</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form onSubmit={handleSubmit} id="task-form">
            <Form.Group className="form-group">
              <Form.Label>Title *</Form.Label>
              <Form.Control 
                type="text" 
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter task title" 
                required
              />
            </Form.Group>

            <Form.Group className="form-group">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Enter description (optional)"
              />
            </Form.Group>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="form-group">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="form-group">
                  <Form.Label>Due Date *</Form.Label>
                  <Form.Control 
                    type="date" 
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="form-group">
                  <Form.Label>Time</Form.Label>
                  <Form.Control 
                    type="time" 
                    name="dueTime"
                    value={formData.dueTime}
                    onChange={handleChange}
                  />
                </Form.Group>
              </div>
            </div>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            type="submit"
            form="task-form"
          >
            Save Task
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TaskPage;
