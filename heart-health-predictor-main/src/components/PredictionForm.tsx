import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { PredictionInput } from "@/lib/prediction";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PredictionFormProps {
  onSubmit: (input: PredictionInput) => void;
  loading: boolean;
}

export const PredictionForm: React.FC<PredictionFormProps> = ({ onSubmit, loading }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    chestPainType: "",
    restingBloodPressure: "",
    cholesterol: "",
    fastingBloodSugar: false,
    ecgResults: "",
    maxHeartRate: "",
    exerciseInducedAngina: false,
    oldpeak: "",
    slope: "",
    ca: "",
    thal: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.age || !formData.gender || !formData.chestPainType) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const age = parseInt(formData.age);
    if (age < 1 || age > 120) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid age (1-120)",
        variant: "destructive",
      });
      return;
    }

    const input: PredictionInput = {
      age,
      gender: formData.gender,
      chestPainType: parseInt(formData.chestPainType),
      restingBloodPressure: parseInt(formData.restingBloodPressure) || 120,
      cholesterol: parseInt(formData.cholesterol) || 200,
      fastingBloodSugar: formData.fastingBloodSugar,
      ecgResults: parseInt(formData.ecgResults) || 0,
      maxHeartRate: parseInt(formData.maxHeartRate) || 150,
      exerciseInducedAngina: formData.exerciseInducedAngina,
      oldpeak: parseFloat(formData.oldpeak) || 0,
      slope: parseInt(formData.slope) || 1,
      ca: parseInt(formData.ca) || 0,
      thal: parseInt(formData.thal) || 0,
    };

    onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="age">Age *</Label>
          <Input
            id="age"
            type="number"
            placeholder="e.g., 55"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">Gender *</Label>
          <Select
            value={formData.gender}
            onValueChange={(value) => setFormData({ ...formData, gender: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chest Pain */}
      <div className="space-y-2">
        <Label htmlFor="chestPainType">Chest Pain Type *</Label>
        <Select
          value={formData.chestPainType}
          onValueChange={(value) => setFormData({ ...formData, chestPainType: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select chest pain type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Typical Angina</SelectItem>
            <SelectItem value="1">Atypical Angina</SelectItem>
            <SelectItem value="2">Non-anginal Pain</SelectItem>
            <SelectItem value="3">Asymptomatic</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Blood Pressure & Cholesterol */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="restingBloodPressure">Resting Blood Pressure (mm Hg)</Label>
          <Input
            id="restingBloodPressure"
            type="number"
            placeholder="e.g., 120"
            value={formData.restingBloodPressure}
            onChange={(e) => setFormData({ ...formData, restingBloodPressure: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cholesterol">Cholesterol (mg/dl)</Label>
          <Input
            id="cholesterol"
            type="number"
            placeholder="e.g., 200"
            value={formData.cholesterol}
            onChange={(e) => setFormData({ ...formData, cholesterol: e.target.value })}
          />
        </div>
      </div>

      {/* Blood Sugar & ECG */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="fastingBloodSugar" className="font-medium">
              Fasting Blood Sugar &gt; 120 mg/dl
            </Label>
            <p className="text-sm text-muted-foreground">Check if true</p>
          </div>
          <Switch
            id="fastingBloodSugar"
            checked={formData.fastingBloodSugar}
            onCheckedChange={(checked) => setFormData({ ...formData, fastingBloodSugar: checked })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ecgResults">Resting ECG Results</Label>
          <Select
            value={formData.ecgResults}
            onValueChange={(value) => setFormData({ ...formData, ecgResults: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select ECG result" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Normal</SelectItem>
              <SelectItem value="1">ST-T Wave Abnormality</SelectItem>
              <SelectItem value="2">Left Ventricular Hypertrophy</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Heart Rate & Exercise */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="maxHeartRate">Maximum Heart Rate</Label>
          <Input
            id="maxHeartRate"
            type="number"
            placeholder="e.g., 150"
            value={formData.maxHeartRate}
            onChange={(e) => setFormData({ ...formData, maxHeartRate: e.target.value })}
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="exerciseInducedAngina" className="font-medium">
              Exercise Induced Angina
            </Label>
            <p className="text-sm text-muted-foreground">Check if yes</p>
          </div>
          <Switch
            id="exerciseInducedAngina"
            checked={formData.exerciseInducedAngina}
            onCheckedChange={(checked) => setFormData({ ...formData, exerciseInducedAngina: checked })}
          />
        </div>
      </div>

      {/* ST Depression & Slope */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="oldpeak">ST Depression (Oldpeak)</Label>
          <Input
            id="oldpeak"
            type="number"
            step="0.1"
            placeholder="e.g., 1.0"
            value={formData.oldpeak}
            onChange={(e) => setFormData({ ...formData, oldpeak: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slope">Slope of Peak Exercise ST</Label>
          <Select
            value={formData.slope}
            onValueChange={(value) => setFormData({ ...formData, slope: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select slope" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Upsloping</SelectItem>
              <SelectItem value="1">Flat</SelectItem>
              <SelectItem value="2">Downsloping</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Vessels & Thal */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="ca">Major Vessels Colored by Fluoroscopy (0-3)</Label>
          <Select
            value={formData.ca}
            onValueChange={(value) => setFormData({ ...formData, ca: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select number" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">0</SelectItem>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="thal">Thalassemia</Label>
          <Select
            value={formData.thal}
            onValueChange={(value) => setFormData({ ...formData, thal: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select thal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Normal</SelectItem>
              <SelectItem value="1">Fixed Defect</SelectItem>
              <SelectItem value="2">Reversible Defect</SelectItem>
              <SelectItem value="3">Unknown</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Predict Heart Disease Risk
      </Button>
    </form>
  );
};
