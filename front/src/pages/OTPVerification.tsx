import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { authService } from "@/services/auth"

export default function OTPVerification() {
  const [otp, setOtp] = useState("")
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (!emailParam) {
      toast.error("Email manquant dans l'URL")
      navigate("/forgot-password")
      return
    }
    setEmail(emailParam)
  }, [searchParams, navigate])
  
  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
      toast.error("Veuillez entrer un code OTP valide")
      return
    }

    setIsLoading(true)
    try {
      const response = await authService.verifyOtp(email, otp, 'reset')
      toast.success("Code OTP vérifié avec succès")
      // Rediriger vers la page de réinitialisation de mot de passe avec le token
      navigate(`/reset-password?token=${response.resetToken}`)
    } catch (error) {
      toast.error(error.message || "Erreur lors de la vérification du code OTP")
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    setIsLoading(true)
    try {
      await authService.forgotPassword(email)
      toast.success("Un nouveau code OTP a été envoyé à votre email")
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de l'envoi du code OTP")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    if (value.length <= 6) {
      setOtp(value)
    }
  }

  return (
    <div className="container flex items-center justify-center min-h-screen">
      <Card className="w-[380px]">
        <CardHeader className="text-center">
          <CardTitle>Vérification</CardTitle>
          <CardDescription>
            Entrez le code à 6 caractères envoyé à {email}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center space-x-2">
            <Input
              type="text"
              value={otp}
              onChange={handleOtpChange}
              maxLength={6}
              className="text-center text-2xl tracking-widest font-mono"
              placeholder="------"
              autoComplete="one-time-code"
            />
          </div>
          <Button 
            className="w-full" 
            onClick={handleVerify}
            disabled={isLoading}
          >
            {isLoading ? "Vérification..." : "Vérifier"}
          </Button>
          <Button 
            variant="link" 
            className="w-full"
            onClick={handleResendOtp}
            disabled={isLoading}
          >
            Renvoyer le code
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
