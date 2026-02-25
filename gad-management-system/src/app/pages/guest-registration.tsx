import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Calendar, MapPin, Clock, Users, CheckCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

interface EventInfo {
  id: number;
  title: string;
  description: string | null;
  location: string;
  startDateTime: string;
  endDateTime: string;
  durationHours: number;
  maxAttendees: number | null;
  status: string;
  allowGuestRegistration: boolean;
  currentAttendees: number;
  availableSlots: number | null;
}

interface GuestRegistrationForm {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestOrganization: string;
  role: string;
  remarks: string;
}

const GuestRegistration = () => {
  const { registrationLink } = useParams<{ registrationLink: string }>();
  const navigate = useNavigate();
  
  const [eventInfo, setEventInfo] = useState<EventInfo | null>(null);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  
  const [formData, setFormData] = useState<GuestRegistrationForm>({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    guestOrganization: "",
    role: "Participant",
    remarks: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchEventInfo();
  }, [registrationLink]);

  const fetchEventInfo = async () => {
    try {
      setIsLoadingEvent(true);
      const response = await axios.get(
        `${API_URL}/api/event-attendance/register/${registrationLink}`
      );

      if (response.data.success) {
        setEventInfo(response.data.data);
      }
    } catch (error: any) {
      console.error("Failed to fetch event:", error);
      toast.error(
        error.response?.data?.message ||
          "Event not found or registration is closed"
      );
      // Redirect to home after 3 seconds
      setTimeout(() => navigate("/"), 3000);
    } finally {
      setIsLoadingEvent(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.guestName.trim()) {
      newErrors.guestName = "Name is required";
    }

    if (!formData.guestEmail.trim()) {
      newErrors.guestEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.guestEmail)) {
      newErrors.guestEmail = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/event-attendance/register/${registrationLink}`,
        formData
      );

      if (response.data.success) {
        setIsRegistered(true);
        toast.success("Registration successful! Check your email for details.");
      }
    } catch (error: any) {
      console.error("Registration failed:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoadingEvent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
            <p className="text-muted-foreground">Loading event information...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!eventInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <h2 className="text-2xl font-bold text-red-600 mb-2">Event Not Found</h2>
            <p className="text-muted-foreground text-center">
              This registration link is invalid or has been closed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
        <Card className="w-full max-w-2xl border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/50">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="h-20 w-20 text-green-600 mb-6" />
            <h2 className="text-3xl font-bold text-green-900 dark:text-green-100 mb-4">
              Registration Successful!
            </h2>
            <p className="text-center text-green-700 dark:text-green-300 mb-8 max-w-md">
              Thank you for registering for <strong>{eventInfo.title}</strong>. 
              A confirmation email has been sent to <strong>{formData.guestEmail}</strong>.
            </p>
            <div className="space-y-2 text-sm text-green-700 dark:text-green-300">
              <p>📅 {formatDate(eventInfo.startDateTime)}</p>
              <p>🕐 {formatTime(eventInfo.startDateTime)} - {formatTime(eventInfo.endDateTime)}</p>
              <p>📍 {eventInfo.location}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Event Information Card */}
        <Card className="mb-6 border-purple-200 bg-purple-50/50 dark:border-purple-800 dark:bg-purple-950/50">
          <CardHeader>
            <CardTitle className="text-2xl text-purple-900 dark:text-purple-100">
              {eventInfo.title}
            </CardTitle>
            {eventInfo.description && (
              <CardDescription className="text-purple-700 dark:text-purple-300 text-base">
                {eventInfo.description}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
                <Calendar className="h-5 w-5" />
                <div>
                  <p className="font-medium">{formatDate(eventInfo.startDateTime)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
                <Clock className="h-5 w-5" />
                <div>
                  <p className="font-medium">
                    {formatTime(eventInfo.startDateTime)} - {formatTime(eventInfo.endDateTime)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    ({eventInfo.durationHours} hours)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
                <MapPin className="h-5 w-5" />
                <p className="font-medium">{eventInfo.location}</p>
              </div>

              {eventInfo.maxAttendees && (
                <div className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
                  <Users className="h-5 w-5" />
                  <div>
                    <p className="font-medium">
                      {eventInfo.currentAttendees} / {eventInfo.maxAttendees} registered
                    </p>
                    {eventInfo.availableSlots !== null && (
                      <p className="text-sm text-muted-foreground">
                        {eventInfo.availableSlots} slots remaining
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {eventInfo.maxAttendees && eventInfo.availableSlots === 0 && (
              <div className="bg-red-100 dark:bg-red-950 border border-red-300 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200 font-medium">
                  ⚠️ This event has reached maximum capacity
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Registration Form */}
        <Card>
          <CardHeader>
            <CardTitle>Guest Registration</CardTitle>
            <CardDescription>
              Please fill out the form below to register for this event
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>
                  Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="Juan Dela Cruz"
                  value={formData.guestName}
                  onChange={(e) =>
                    setFormData({ ...formData, guestName: e.target.value })
                  }
                  disabled={isSubmitting}
                />
                {errors.guestName && (
                  <p className="text-sm text-red-500">{errors.guestName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="email"
                  placeholder="juan.delacruz@example.com"
                  value={formData.guestEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, guestEmail: e.target.value })
                  }
                  disabled={isSubmitting}
                />
                {errors.guestEmail && (
                  <p className="text-sm text-red-500">{errors.guestEmail}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input
                    type="tel"
                    placeholder="+63 912 345 6789"
                    value={formData.guestPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, guestPhone: e.target.value })
                    }
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Organization</Label>
                  <Input
                    placeholder="External Partner NGO"
                    value={formData.guestOrganization}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        guestOrganization: e.target.value,
                      })
                    }
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Role/Position</Label>
                <Input
                  placeholder="e.g., Participant, Observer, Speaker"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label>Remarks (Optional)</Label>
                <Textarea
                  placeholder="Any special requirements or notes..."
                  rows={3}
                  value={formData.remarks}
                  onChange={(e) =>
                    setFormData({ ...formData, remarks: e.target.value })
                  }
                  disabled={isSubmitting}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={
                  isSubmitting ||
                  (eventInfo.maxAttendees !== null &&
                    eventInfo.availableSlots === 0)
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Registering...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          This is a public registration form. For personnel, please log in to register.
        </p>
      </div>
    </div>
  );
};

export default GuestRegistration;
