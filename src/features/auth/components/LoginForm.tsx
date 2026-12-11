import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ProForm, ProFormText } from "@ant-design/pro-components";
import { AlertCircle, Lock, Mail } from "lucide-react";
import { TextField } from "@/components/form/FormFields";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { queryClient } from "@/config/query-client";
import { APP_NAME, MIN_PASSWORD_LENGTH, ROUTES } from "@/constants";
import { useAuth, useNotify } from "@/hooks";
import { getApiErrorMessage } from "@/services/api";
import { AUTH_QUERY_KEYS, getSession, useSignInMutation } from "../api/auth.api";
import { loginSchema, type LoginFormValues } from "../schemas/login.schema";
import { mapSessionUser } from "../utils/map-session-user";

function getSafeRedirect(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return ROUTES.HOME;
}

export function LoginForm() {
  const { setUser } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const signInMutation = useSignInMutation();

  const handleSubmit = async (values: LoginFormValues) => {
    setErrorMsg(null);
    try {
      const res = await signInMutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
      });

      const session = await getSession();
      if (session) {
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, session);
      } else {
        setUser(mapSessionUser(res.user));
      }

      notify.success("Signed in successfully");
      const redirect = getSafeRedirect(searchParams.get("redirect"));
      navigate(redirect, { replace: true });
      return true;
    } catch (error) {
      setErrorMsg(getApiErrorMessage(error, "Invalid email or password"));
      return false;
    }
  };

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-semibold tracking-tight">{APP_NAME}</CardTitle>
        <CardDescription>Sign in with your email and password to continue</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMsg ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        ) : null}

        <ProForm<LoginFormValues>
          layout="vertical"
          onFinish={handleSubmit}
          submitter={{
            render: () => (
              <Button
                type="submit"
                size="lg"
                loading={signInMutation.isPending}
                className="mt-1 w-full"
              >
                Sign in
              </Button>
            ),
          }}
        >
          <TextField
            name="email"
            label="Email"
            required
            preset="email"
            zodSchema={loginSchema.shape.email}
            placeholder="name@company.com"
            fieldProps={{
              size: "large",
              prefix: <Mail className="h-4 w-4 text-muted-foreground" />,
              autoComplete: "email",
            }}
          />

          <ProFormText.Password
            name="password"
            label="Password"
            placeholder="Enter your password"
            rules={[
              { required: true, message: "Password is required" },
              {
                min: MIN_PASSWORD_LENGTH,
                message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
              },
            ]}
            fieldProps={{
              size: "large",
              prefix: <Lock className="h-4 w-4 text-muted-foreground" />,
              autoComplete: "current-password",
            }}
          />
        </ProForm>
      </CardContent>
    </Card>
  );
}
