import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProjectPage = () => {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <h2>Projects</h2>
      <div className="content">
        <p>Project management content will go here.</p>
      </div>
    </div>
  );
};

export default ProjectPage;
