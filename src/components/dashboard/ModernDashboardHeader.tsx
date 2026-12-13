import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Sparkles,
  Settings,
  TrendingUp,
  Eye,
  EyeOff
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { TIERS } from "@/lib/subscription-tiers";
import { NotificationCenter } from "./NotificationCenter";

interface ModernDashboardHeaderProps {
  totalBalance: number;
  currency?: string;
  onNewTransaction?: () => void;
  userName?: string | null;
  hasWallets?: boolean;
}

const formatBalance = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency
    }).format(amount);
  } catch (error) {
    console.warn("Unable to format balance", error);
    return `${currency} ${amount.toFixed(2)}`;
  }
};

export const ModernDashboardHeader = ({
  totalBalance,
  currency = "USD",
  onNewTransaction,
  userName,
  hasWallets = false
}: ModernDashboardHeaderProps) => {
  const { user } = useAuth();
  const { tier } = useSubscription();
  const [showBalance, setShowBalance] = useState(true);

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Good morning" : currentHour < 17 ? "Good afternoon" : "Good evening";

  const displayName = useMemo(() => {
    if (userName) {
      return userName;
    }

    if (user?.name) {
      return user.name;
    }

    if (user?.email) {
      return user.email.split("@")[0];
    }

    return "there";
  }, [userName, user]);

  return (
    <div className="space-y-6 mb-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              {greeting}, {displayName}
            </h1>
            {tier !== "free" && (
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                {TIERS[tier].name}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">Here's your financial overview for today</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <NotificationCenter />
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link to="/settings" aria-label="Settings">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </Link>
          </Button>
          <Button
            className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            onClick={onNewTransaction}
            disabled={!hasWallets}
          >
            <Plus className="h-4 w-4" />
            New Transaction
          </Button>
        </div>
      </div>

      {/* Balance Overview */}
      <Card className="border-0 bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-white/90">Total Balance</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBalance(!showBalance)}
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold">
              {showBalance ? formatBalance(totalBalance, currency) : "••••••"}
            </p>
            {hasWallets ? (
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-400" />
                <span className="text-sm text-green-400">Track your spending trends in real time</span>
              </div>
            ) : (
              <div className="text-sm text-white/70">
                Connect a wallet to start monitoring your balances
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
