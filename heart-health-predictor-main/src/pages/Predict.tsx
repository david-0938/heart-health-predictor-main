import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { PredictionForm } from "@/components/PredictionForm";
import { PredictionResult } from "@/components/PredictionResult";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { predictHeartDisease, PredictionInput, PredictionResult as PredictionResultType } from "@/lib/prediction";
import { useToast } from "@/hooks/use-toast";
import { Heart, RotateCcw } from "lucide-react";

const Predict = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [result, setResult] = useState<PredictionResultType | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async (input: PredictionInput) => {
    setLoading(true);
    
    // Run prediction
    const predictionResult = predictHeartDisease(input);
    
    // Save to database
    if (user) {
      const { error } = await supabase.from("predictions").insert({
        user_id: user.id,
        age: input.age,
        gender: input.gender,
        chest_pain_type: input.chestPainType,
        resting_blood_pressure: input.restingBloodPressure,
        cholesterol: input.cholesterol,
        fasting_blood_sugar: input.fastingBloodSugar,
        ecg_results: input.ecgResults,
        max_heart_rate: input.maxHeartRate,
        exercise_induced_angina: input.exerciseInducedAngina,
        oldpeak: input.oldpeak,
        slope: input.slope,
        ca: input.ca,
        thal: input.thal,
        prediction_result: predictionResult.prediction,
        probability: predictionResult.probability,
      });

      if (error) {
        console.error("Error saving prediction:", error);
        toast({
          title: "Warning",
          description: "Prediction completed but could not be saved to history",
          variant: "destructive",
        });
      }
    }

    setResult(predictionResult);
    setLoading(false);
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <Layout>
      <div className="container max-w-4xl py-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Heart className="h-8 w-8 text-primary animate-heartbeat" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Heart Disease Prediction</h1>
          <p className="mt-2 text-muted-foreground">
            Enter your health metrics to assess your heart disease risk
          </p>
        </div>

        {result ? (
          <div className="space-y-6">
            <PredictionResult result={result} />
            <div className="flex justify-center">
              <Button onClick={handleReset} variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                New Prediction
              </Button>
            </div>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Health Assessment Form</CardTitle>
              <CardDescription>
                Please provide accurate information for the most reliable prediction
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PredictionForm onSubmit={handlePredict} loading={loading} />
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Predict;
