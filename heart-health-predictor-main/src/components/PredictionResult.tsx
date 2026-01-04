import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PredictionResult as PredictionResultType } from "@/lib/prediction";
import { Heart, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface PredictionResultProps {
  result: PredictionResultType;
}

export const PredictionResult: React.FC<PredictionResultProps> = ({ result }) => {
  const getRiskConfig = () => {
    switch (result.riskLevel) {
      case "high":
        return {
          icon: AlertTriangle,
          color: "text-destructive",
          bg: "bg-destructive/10",
          border: "border-destructive/30",
          label: "High Risk",
        };
      case "moderate":
        return {
          icon: Info,
          color: "text-warning",
          bg: "bg-warning/10",
          border: "border-warning/30",
          label: "Moderate Risk",
        };
      default:
        return {
          icon: CheckCircle,
          color: "text-success",
          bg: "bg-success/10",
          border: "border-success/30",
          label: "Low Risk",
        };
    }
  };

  const config = getRiskConfig();
  const Icon = config.icon;

  return (
    <div className="space-y-6">
      {/* Main Result Card */}
      <Card className={cn("border-2", config.border, config.bg)}>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <div className={cn("mb-4 rounded-full p-4", config.bg)}>
              {result.prediction ? (
                <Heart className={cn("h-12 w-12", config.color)} />
              ) : (
                <Icon className={cn("h-12 w-12", config.color)} />
              )}
            </div>
            <h2 className="text-2xl font-bold">
              {result.prediction ? "Heart Disease Detected" : "No Heart Disease Detected"}
            </h2>
            <Badge className={cn("mt-2", config.bg, config.color)} variant="outline">
              {config.label}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Probability Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Risk Probability</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Heart Disease Risk</span>
              <span className="font-bold">{result.probability}%</span>
            </div>
            <Progress 
              value={result.probability} 
              className={cn(
                "h-3",
                result.probability >= 60 && "[&>div]:bg-destructive",
                result.probability >= 30 && result.probability < 60 && "[&>div]:bg-warning",
                result.probability < 30 && "[&>div]:bg-success"
              )}
            />
            <p className="text-xs text-muted-foreground">
              Based on logistic regression model trained on UCI Heart Disease Dataset
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Risk Factors */}
      {result.riskFactors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Identified Risk Factors</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.riskFactors.map((factor, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {result.riskLevel === "high" && (
              <>
                <li>• Consult a cardiologist immediately</li>
                <li>• Consider comprehensive cardiac testing</li>
                <li>• Review and modify lifestyle factors</li>
              </>
            )}
            {result.riskLevel === "moderate" && (
              <>
                <li>• Schedule a check-up with your doctor</li>
                <li>• Monitor blood pressure and cholesterol regularly</li>
                <li>• Adopt heart-healthy lifestyle changes</li>
              </>
            )}
            {result.riskLevel === "low" && (
              <>
                <li>• Continue maintaining a healthy lifestyle</li>
                <li>• Regular exercise and balanced diet</li>
                <li>• Annual health check-ups recommended</li>
              </>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
