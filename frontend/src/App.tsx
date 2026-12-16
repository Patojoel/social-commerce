import { useMemo } from "react";
import {  useSelector } from "react-redux";
import { RouterProvider } from "react-router-dom";

import { type AppStore } from "@/app/store/create-store";
import { Toaster } from "@/components/ui/toast";
import { AppRouter } from "./app/router/appRouter";

const App = ({ appStore }: { appStore: AppStore }) => {
  const isRehydrated = useSelector((state: any) => state._persist?.rehydrated);

  const router = useMemo(
    () => (isRehydrated ? AppRouter({ store: appStore }) : null),
    [isRehydrated, appStore],
  );

  if (!router) return null;

  return (
    <Toaster>
      <RouterProvider router={router} />
    </Toaster>
  );
};

export default App;
