import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Result from "./pages/Result";
import History from "./pages/History";

export const routers = [
    {
      path: "/",
      name: 'home',
      element: <Index />,
    },
    {
      path: "/result",
      name: 'result',
      element: <Result />,
    },
    {
      path: "/history",
      name: 'history',
      element: <History />,
    },
    /* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */
    {
      path: "*",
      name: '404',
      element: <NotFound />,
    },
];

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;