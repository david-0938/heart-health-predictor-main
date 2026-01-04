import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Activity, ClipboardList, TrendingUp, ArrowRight } from "lucide-react";
import { MODEL_ACCURACY } from "@/lib/prediction";

interface PredictionStats {
  total: number;
  positive: number;
  negative: number;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<PredictionStats>({ total: 0, positive: 0, negative: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("predictions")
        .select("prediction_result")
        .eq("user_id", user.id);

      if (!error && data) {
        const positive = data.filter((p) => p.prediction_result).length;
        setStats({
          total: data.length,
          positive,
          negative: data.length - positive,
        });
      }
      setLoading(false);
    };

    fetchStats();
  }, [user]);

  const statCards = [
    {
      title: "Total Predictions",
      value: stats.total,
      icon: ClipboardList,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "High Risk Detected",
      value: stats.positive,
      icon: Heart,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Low Risk",
      value: stats.negative,
      icon: Activity,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Model Accuracy",
      value: `${MODEL_ACCURACY}%`,
      icon: TrendingUp,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <Layout>
      <div className="container py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome, {user?.user_metadata?.full_name || user?.email?.split("@")[0]}!
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your heart health dashboard - track predictions and stay informed
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className={`rounded-lg p-3 ${stat.bg}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">
                    {loading ? "..." : stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                New Prediction
              </CardTitle>
              <CardDescription>
                Run a heart disease risk assessment based on your health metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full sm:w-auto">
                <Link to="/predict">
                  Start Prediction
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-muted-foreground" />
                About the Model
              </CardTitle>
              <CardDescription>
                Understanding our prediction algorithm
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong>Algorithm:</strong> Logistic Regression
              </p>
              <p>
                <strong>Dataset:</strong> UCI Heart Disease Dataset
              </p>
              <p>
                <strong>Features:</strong> 13 health indicators
              </p>
              <p>
                <strong>Accuracy:</strong> {MODEL_ACCURACY}% on test data
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Disclaimer */}
        <Card className="mt-8 border-warning/50 bg-warning/5">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong>Disclaimer:</strong> This tool is for educational purposes only and should not
              replace professional medical advice. Always consult a healthcare provider for accurate
              diagnosis and treatment.
            </p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
