import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DocPilot API',
      version: '1.0.0',
      description: 'API documentation for DocPilot',
    },
    servers: [
      {
        url: 'http://localhost:8080/api',
        description: 'Local development server',
      },
      {
        url: 'https://docpilot-t2rn.onrender.com/api',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Activity: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Activity ID',
            },
            activityName: {
              type: 'string',
              description: 'Name of the activity',
            },
            activityDate: {
              type: 'string',
              description: 'Date of the activity',
            },
            coordinators: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Array of coordinator IDs',
            },
            volunteers: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Array of volunteer IDs',
            },
            photosLink: {
              type: 'string',
              description: 'Link to photos',
            },
            hrs: {
              type: 'string',
              description: 'Hours spent',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/modules/**/*.routes.js'], // paths to files containing annotations
};

const specs = swaggerJSDoc(options);

export default specs;