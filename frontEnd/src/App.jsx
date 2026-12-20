import React, { useEffect, useState } from "react";
import "./index.css";
import useLiveTasks from "./hooks/useLiveTasks.js";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store } from "./store/index.js";
import { replaceFilters } from "./store/slices/uiSlice.js";
import { useRefreshMutation } from "./store/api/authApi.js";
import ProtectedRoute from "./components/protected-route/index.jsx";
import LoginPage from "./pages/login-page/index.jsx";
import RegisterPage from "./pages/register-page/index.jsx";
import BoardsPage from "./pages/boards-page/index.jsx";
import BoardStatsPage from "./pages/board-stats-page/index.jsx";
import { currentRoute, readFilters } from "./utils/navigation.js";
import ErrorBoundary from "./components/error-boundary/index.jsx";
import RootLayout from "./layouts/root-layout/index.jsx";
import TasksPage from "./pages/tasks-page/index.jsx";
import NewTaskPage from "./pages/new-task-page/index.jsx";
import TaskDetailPage from "./pages/task-detail-page/index.jsx";
import EditTaskPage from "./pages/edit-task-page/index.jsx";
import LearnPage from "./pages/learn-page/index.jsx";
import NotFoundPage from "./pages/not-found-page/index.jsx";
function Workspace() {
  const dispatch = useDispatch();
  const liveStatus = useLiveTasks();
  const status = useSelector((state) => state.auth.status);
  const [refresh] = useRefreshMutation();
  useEffect(() => {
    refresh();
  }, [refresh]);
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    function onRouteChange() {
      const next = currentRoute();
      if (next.split("?")[0] === "/tasks")
        dispatch(replaceFilters(readFilters(next)));
      setRoute(next);
    }
    onRouteChange();
    window.addEventListener("hashchange", onRouteChange);
    return () => window.removeEventListener("hashchange", onRouteChange);
  }, [dispatch]);
  const path = route.split("?")[0];
  let page = <NotFoundPage />;
  if (path === "/" || path === "/tasks") page = <TasksPage />;
  else if (path === "/tasks/new") page = <NewTaskPage />;
  else if (path === "/boards") page = <BoardsPage />;
  else if (path === "/boards/stats") page = <BoardStatsPage />;
  else if (path === "/learn") page = <LearnPage />;
  else {
    const parts = path.split("/");
    if (parts[1] === "tasks" && parts[2]) {
      let id = parts[2];
      try {
        id = decodeURIComponent(id);
      } catch (error) {
        /* Invalid route stays not found. */
      }
      if (parts.length === 3) page = <TaskDetailPage key={id} id={id} />;
      if (parts.length === 4 && parts[3] === "edit")
        page = <EditTaskPage key={id} id={id} />;
    }
  }
  if (status === "anonymous" && path === "/register") page = <RegisterPage />;
  else if (status === "anonymous" && path === "/login") page = <LoginPage />;
  else if (
    status === "authenticated" &&
    (path === "/login" || path === "/register")
  )
    page = <BoardsPage />;
  else page = <ProtectedRoute>{page}</ProtectedRoute>;
  return (
    <RootLayout path={path} liveStatus={liveStatus}>
      {page}
    </RootLayout>
  );
}
export default function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <Workspace />
      </ErrorBoundary>
    </Provider>
  );
}
