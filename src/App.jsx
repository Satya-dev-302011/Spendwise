import './App.css';
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  Navigate,
} from 'react-router-dom';
import Expense from './components/Expense';
import Footer from './components/Footer';
import Header from './components/Header';
import Home from './components/Home';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Dashboard from './components/Dashboard';

const AppStructure = () => {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50">
      <div>
        <Header />
        <main className="pb-10">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

function App() {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <AppStructure />,
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          path: 'expenses',
          element: <Expense />,
        },
        {
          path: 'dashboard',
          element: <Dashboard />,
        },
      ],
    },
    {
      path: '/login',
      element: <Login />,
    },
    {
      path: '/register',
      element: <SignUp />,
    },
    {
      path: '*',
      element: <Navigate to="/" replace />,
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
