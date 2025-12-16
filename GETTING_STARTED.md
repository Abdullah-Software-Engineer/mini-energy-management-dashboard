# Getting Started Guide

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (version 18 or higher recommended)
- **npm** (comes with Node.js) or **yarn** or **pnpm**
- A code editor (VS Code recommended)
- Git (for version control)

### Verify Installation

Open your terminal/command prompt and run:

```bash
node --version
npm --version
```

If both commands return version numbers, you're ready to proceed!

## Installation Steps

### 1. Clone or Navigate to the Project

If you have the project in a repository:

```bash
git clone <repository-url>
cd mini-energy-management-dashboard
```

Or if you already have the project folder:

```bash
cd mini-energy-management-dashboard
```

### 2. Install Dependencies

Install all required packages using npm:

```bash
npm install
```

This will install all dependencies listed in `package.json`, including:
- React and React DOM
- Redux Toolkit
- React Router
- ECharts
- Tailwind CSS
- And many more...

**Note**: This may take a few minutes depending on your internet connection.

### 3. Verify Installation

After installation completes, you should see a `node_modules` folder in your project directory. If there are any errors during installation, they will be displayed in the terminal.

## Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

The application will start and you should see output like:

```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:8080/
  ➜  Network: use --host to expose
```

Open your browser and navigate to **http://localhost:8080**

The development server includes:
- Hot Module Replacement (HMR) - changes reflect immediately
- Fast refresh for React components
- Error overlay in the browser

### Build for Production

To create a production build:

```bash
npm run build
```

This creates an optimized build in the `dist` folder.

### Preview Production Build

To preview the production build locally:

```bash
npm run preview
```

This serves the production build on a local server (usually http://localhost:4173).

## Project Scripts

The following scripts are available in `package.json`:

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint to check code quality |

## Project Structure Overview

```
mini-energy-management-dashboard/
├── public/                 # Static assets
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── components/         # React components
│   │   ├── dashboard/     # Dashboard components
│   │   ├── layout/        # Layout components
│   │   ├── site/          # Site detail components
│   │   └── ui/            # Reusable UI components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions
│   ├── pages/             # Page components
│   ├── services/          # API services
│   ├── store/             # Redux store
│   │   └── slices/        # Redux slices
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
├── index.html             # HTML template
├── package.json           # Dependencies and scripts
├── vite.config.ts         # Vite configuration
├── tailwind.config.ts     # Tailwind CSS configuration
└── tsconfig.json          # TypeScript configuration
```

## Configuration

### Port Configuration

The development server runs on port **8080** by default. To change this, edit `vite.config.ts`:

```typescript
server: {
  host: "::",
  port: 8080,  // Change this to your desired port
},
```

### Environment Variables

Currently, the app uses mock data and doesn't require environment variables. If you need to add API endpoints or other configuration:

1. Create a `.env` file in the root directory
2. Add your variables:
   ```
   VITE_API_URL=http://localhost:3000/api
   ```
3. Access them in code: `import.meta.env.VITE_API_URL`

## Troubleshooting

### Common Issues

#### Port Already in Use

If port 8080 is already in use:

**Windows:**
```bash
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
lsof -ti:8080 | xargs kill -9
```

Or change the port in `vite.config.ts`.

#### Module Not Found Errors

If you encounter module not found errors:

```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall dependencies
npm install
```

#### TypeScript Errors

If you see TypeScript errors:

```bash
# Restart your TypeScript server in VS Code
# Or run:
npm run lint
```

#### Build Errors

If the build fails:

1. Check for TypeScript errors: `npm run lint`
2. Ensure all dependencies are installed: `npm install`
3. Clear the build cache and rebuild

### Browser Compatibility

The app is tested and works on:
- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

For older browsers, you may need to add polyfills.

## Development Tips

### 1. Code Formatting

The project uses ESLint for code quality. Run:

```bash
npm run lint
```

### 2. Hot Reload

The development server supports hot module replacement. When you save a file:
- React components update automatically
- State is preserved (usually)
- No full page reload needed

### 3. Component Development

- Components are in `src/components/`
- Use TypeScript for type safety
- Follow the existing component patterns
- Use Tailwind CSS for styling

### 4. State Management

- Use Redux Toolkit for global state
- Create slices in `src/store/slices/`
- Use typed hooks from `src/store/hooks.ts`

### 5. Adding New Routes

Edit `src/App.tsx`:

```typescript
<Route path="/your-route" element={<YourComponent />} />
```

## Next Steps

1. **Explore the Dashboard**: Navigate through the app to understand its features
2. **Review the Code**: Check out `src/pages/Index.tsx` and `src/pages/SiteDetails.tsx`
3. **Read Documentation**: See `APP_WORKING.md` for detailed architecture documentation
4. **Customize**: Modify components, add features, or integrate with real APIs

## Additional Resources

- [React Documentation](https://react.dev/)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [ECharts Documentation](https://echarts.apache.org/)

## Getting Help

If you encounter issues:

1. Check the browser console for errors
2. Review the terminal output
3. Check the troubleshooting section above
4. Review the code in `APP_WORKING.md` for understanding the architecture

## Project Status

This is a demo/development project using mock data. Key features:

✅ Real-time power monitoring  
✅ Alarm management  
✅ Site details view  
✅ Energy reporting  
✅ Maintenance tickets  
✅ Responsive design  
✅ Dark/Light theme  

🚧 Currently using mock data (ready for API integration)

---

**Happy Coding!** 🚀

