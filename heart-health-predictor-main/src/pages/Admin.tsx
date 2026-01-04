import { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Activity, TrendingUp, Heart } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { format } from "date-fns";

interface Prediction {
  id: string;
  created_at: string;
  user_id: string;
  age: number;
  gender: string;
  prediction_result: boolean;
  probability: number;
}

interface Profile {
  user_id: string;
  full_name: string;
  email: string;
}

const Admin = () => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [profiles, setProfiles] = useState<Map<string, Profile>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch all predictions
      const { data: predictionsData } = await supabase
        .from("predictions")
        .select("*")
        .order("created_at", { ascending: false });

      // Fetch all profiles
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("*");

      if (predictionsData) {
        setPredictions(predictionsData);
      }

      if (profilesData) {
        const profileMap = new Map<string, Profile>();
        profilesData.forEach((profile) => {
          profileMap.set(profile.user_id, profile);
        });
        setProfiles(profileMap);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  // Calculate statistics
  const totalPredictions = predictions.length;
  const positiveResults = predictions.filter((p) => p.prediction_result).length;
  const negativeResults = totalPredictions - positiveResults;
  const uniqueUsers = new Set(predictions.map((p) => p.user_id)).size;

  // Chart data
  const pieData = [
    { name: "High Risk", value: positiveResults, color: "hsl(346, 77%, 50%)" },
    { name: "Low Risk", value: negativeResults, color: "hsl(142, 76%, 36%)" },
  ];

  const ageGroups = predictions.reduce((acc, p) => {
    const group = p.age < 30 ? "<30" : p.age < 45 ? "30-44" : p.age < 60 ? "45-59" : "60+";
    acc[group] = (acc[group] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const ageChartData = Object.entries(ageGroups).map(([age, count]) => ({
    age,
    count,
  }));

  const statCards = [
    { title: "Total Predictions", value: totalPredictions, icon: Activity, color: "text-blue-500" },
    { title: "Unique Users", value: uniqueUsers, icon: Users, color: "text-purple-500" },
    { title: "High Risk Cases", value: positiveResults, icon: Heart, color: "text-primary" },
    { title: "Detection Rate", value: `${totalPredictions ? Math.round((positiveResults / totalPredictions) * 100) : 0}%`, icon: TrendingUp, color: "text-warning" },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            View all prediction records and system statistics
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-lg bg-muted p-3">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Prediction Results Distribution</CardTitle>
              <CardDescription>High risk vs low risk predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Predictions by Age Group</CardTitle>
              <CardDescription>Distribution across age ranges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ageChartData}>
                    <XAxis dataKey="age" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="hsl(346, 77%, 50%)" name="Predictions" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Predictions Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Prediction Records</CardTitle>
            <CardDescription>Complete history of all predictions made by users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Probability</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {predictions.map((prediction) => (
                    <TableRow key={prediction.id}>
                      <TableCell>
                        {format(new Date(prediction.created_at), "MMM dd, yyyy HH:mm")}
                      </TableCell>
                      <TableCell>
                        {profiles.get(prediction.user_id)?.full_name || 
                         profiles.get(prediction.user_id)?.email || 
                         "Unknown"}
                      </TableCell>
                      <TableCell>{prediction.age}</TableCell>
                      <TableCell className="capitalize">{prediction.gender}</TableCell>
                      <TableCell>
                        <Badge variant={prediction.prediction_result ? "destructive" : "default"}>
                          {prediction.prediction_result ? "High Risk" : "Low Risk"}
                        </Badge>
                      </TableCell>
                      <TableCell>{prediction.probability}%</TableCell>
                    </TableRow>
                  ))}
                  {predictions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No predictions recorded yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Admin;
