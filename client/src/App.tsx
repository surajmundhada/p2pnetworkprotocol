import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}


import { useState } from "react";
import Login from "@/pages/Login";

function App() {
  const [user, setUser] = useState<{ username: string; roomId: string } | null>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {!user ? (
          <Login onLogin={(username, roomId) => setUser({ username, roomId })} />
        ) : (
          <Dashboard user={user} />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
