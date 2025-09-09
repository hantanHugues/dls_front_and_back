import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Edit, Shield, Award, Trophy, Gamepad, Star, Clock, MapPin, Mail, Phone, Loader2, KeyRound, CheckCircle, Lock, Crown, Wallet, Camera, Upload, BarChart, Info, Eye, EyeOff } from "lucide-react";
import { useLocation } from 'react-router-dom';
import { useAuth } from "@/contexts/AuthContext";
import { uploadService } from "@/services/upload";
import { userService } from "@/services/user";
import { statisticsService, UserGameStats } from "@/services/statisticsService";
import { useToast } from "@/components/ui/use-toast";
import { User as UserType } from "@/services/auth";
import { COUNTRIES, getTimezoneForCountry } from "@/config/country-timezones";
import { formatCurrency, convertCurrencySync } from "@/config/currency";
import { Badge } from '@/components/ui/badge';

const Profile: React.FC = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const gameId = searchParams.get('game');
  const [activeTab, setActiveTab] = useState("profile");
  const { user, updateUserInfo } = useAuth();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    bio: "",
    country: "",
    timezone: "",
    phoneNumber: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState({ current: false, new: false, confirm: false });

  const [gameStats, setGameStats] = useState<UserGameStats | null>(null);
  const [isLoadingGameStats, setIsLoadingGameStats] = useState(false);

  const resetFormData = useCallback(() => {
    if (user) {
      setFormData({
        username: user.username || "",
        email: user.email || "",
        bio: user.profile?.bio || "",
        country: user.profile?.country || "",
        timezone: user.timezone || "",
        phoneNumber: user.phoneNumber || "",
      });
      setAvatarPreview(user.avatar || null);
    }
  }, [user]);

  useEffect(() => {
    resetFormData();
  }, [user, resetFormData]);

  useEffect(() => {
    if (user && gameId) {
      const fetchGameStats = async () => {
        setIsLoadingGameStats(true);
        try {
          const stats = await statisticsService.getUserGameStats(gameId);
          setGameStats(stats);
        } catch (error) {
          console.error(`Erreur lors de la récupération des stats pour le jeu ${gameId}:`, error);
          toast({ title: "Erreur de statistiques", description: "Impossible de charger les statistiques pour ce jeu.", variant: "destructive" });
        } finally {
          setIsLoadingGameStats(false);
        }
      };
      fetchGameStats();
    }
  }, [user, gameId, toast]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    const newFormData = { ...formData, [name]: value };
    if (name === "country") {
      newFormData.timezone = getTimezoneForCountry(value);
    }
    setFormData(newFormData);
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: "Type de fichier non supporté", description: "Veuillez sélectionner une image.", variant: "destructive" });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "Fichier trop volumineux", description: "L'image ne doit pas dépasser 5MB.", variant: "destructive" });
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async () => {
    setIsUploading(true);
    try {
      let avatarUrl = user?.avatar;
      if (avatarFile) {
        avatarUrl = await uploadService.uploadImage(avatarFile);
      }

      const profileToUpdate = {
        ...formData,
        avatar: avatarUrl,
      };

      const updatedUser = await userService.updateProfile(profileToUpdate);
      
      if (updateUserInfo && user) {
        const updatedUserData: UserType = {
          ...user,
          username: updatedUser.username,
          email: updatedUser.email,
          avatar: updatedUser.avatar,
          phoneNumber: updatedUser.phoneNumber,
          timezone: updatedUser.timezone,
          profile: {
            ...user.profile,
            bio: updatedUser.profile.bio,
            country: updatedUser.profile.country,
          }
        };
        updateUserInfo(updatedUserData);
      }
      
      toast({ title: "Profil mis à jour", description: "Vos informations ont été enregistrées.", variant: 'default' });
      setIsEditing(false);
    } catch (error) {
      console.error("Erreur lors de la mise à jour du profil:", error);
      toast({ title: "Erreur", description: "La mise à jour du profil a échoué.", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelEdit = () => {
    resetFormData();
    setIsEditing(false);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdatePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast({ title: "Erreur", description: "Les nouveaux mots de passe ne correspondent pas.", variant: "destructive" });
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await userService.updatePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast({ title: "Succès", description: "Votre mot de passe a été mis à jour.", variant: 'default' });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "La mise à jour du mot de passe a échoué.";
      toast({ title: "Erreur", description: errorMessage, variant: "destructive" });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const toggleShowPassword = (field: keyof typeof showPassword) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const convertedSolde = user?.solde ? convertCurrencySync(user.solde, 'XOF', user.preferredCurrency || 'XOF') : 0;

  const renderInfoField = (icon: React.ReactNode, label: string, value: string | number | undefined) => (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-arena-gray-700/50 rounded-lg">{icon}</div>
      <div>
        <p className="text-white/60">{label}</p>
        <p className="font-semibold text-white">{value || 'Non spécifié'}</p>
      </div>
    </div>
  );

  const renderStatCard = (icon: React.ReactNode, label: string, value: string | number | undefined, color: string) => (
    <div className={`bg-arena-gray-800/80 border border-arena-gray-700 p-4 rounded-lg flex items-center gap-4`}>
      <div className={`w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br ${color} text-white shadow-lg`}>{icon}</div>
      <div>
        <p className="text-sm text-white/70">{label}</p>
        <p className="text-xl font-bold text-white">{value || 'N/A'}</p>
      </div>
    </div>
  );

  const getBadgeColor = (level: string) => {
    switch(level) {
      case 'Or': return "border-arena-orange bg-arena-orange/20 text-arena-orange";
      case 'Argent': return "border-gray-500 bg-gray-500/20 text-gray-400";
      default: return "border-arena-blue bg-arena-blue/20 text-arena-blue";
    }
  };

  return (
    <div className="min-h-screen bg-arena-gray-900">
      <div className="min-h-screen bg-arena-gray-900">
        <main className="container mx-auto py-12 px-4 text-white">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="bg-transparent border-0 shadow-none overflow-hidden mb-8">
              <CardHeader className="p-0">
                <div className="h-48 bg-gradient-to-r from-arena-blue/80 to-arena-blue/60 relative">
                  <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('/assets/arena_banner.jpg')" }}></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>
              </CardHeader>
              <CardContent className="p-6 -mt-24 relative z-10 flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                  <img src={avatarPreview || user?.avatar || '/assets/default-avatar.png'} alt="Avatar" className="w-32 h-32 rounded-full object-cover border-4 border-arena-blue/50 shadow-lg" />
                  <label htmlFor="avatar-upload" className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-arena-orange to-arena-blue rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                    <Camera className="w-5 h-5 text-white" />
                    <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </label>
                </div>
                <div className="flex-grow text-center md:text-left">
                  <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-arena-blue to-arena-orange">{user?.username}</h1>
                  <p className="dark:text-white/70 text-gray-500 mt-1">{user?.profile?.bio || 'Joueur passionné de l\'arène'}</p>
                  <div className="flex items-center justify-center md:justify-start gap-4 mt-3">
                    <div className="flex items-center gap-2 text-sm dark:bg-arena-gray/50 bg-white/10 px-3 py-1 rounded-full">
                      <Crown className="w-4 h-4 text-arena-orange" />
                      <span>Niveau: <span className="font-bold">{user?.sponsorship?.level || 'Bronze'}</span></span>
                    </div>
                    <div className="flex items-center gap-2 text-sm dark:bg-arena-gray/50 bg-white/10 px-3 py-1 rounded-full">
                      <Wallet className="w-4 h-4 text-arena-blue" />
                      <span>Solde: <span className="font-bold">{formatCurrency(convertedSolde, user?.preferredCurrency || 'XOF')}</span></span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column */}
            <motion.div className="lg:col-span-1 space-y-8" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
              <Card className="bg-arena-gray-800/80 border border-arena-gray-700 backdrop-blur-lg">
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Info className="w-5 h-5 text-arena-blue"/>Contact & Infos</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {renderInfoField(<Mail className="w-5 h-5 text-arena-blue"/>, "Email", user?.email)}
                  {renderInfoField(<Phone className="w-5 h-5 text-arena-blue"/>, "Téléphone", user?.phoneNumber)}
                  {renderInfoField(<MapPin className="w-5 h-5 text-arena-blue"/>, "Pays", user?.profile?.country)}
                  {renderInfoField(<Clock className="w-5 h-5 text-arena-blue"/>, "Fuseau Horaire", user?.timezone)}
                </CardContent>
              </Card>

              {gameId && (
                <Card className="bg-arena-gray-800/80 border border-arena-gray-700 backdrop-blur-lg">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><BarChart className="w-5 h-5 text-arena-blue"/>Stats pour {gameId}</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {isLoadingGameStats ? <Loader2 className="mx-auto h-8 w-8 animate-spin text-arena-blue" /> :
                      gameStats ? (
                        <>
                          {renderStatCard(<Trophy className="w-6 h-6"/>, "Classement", `#${gameStats.ranking}`, "from-arena-blue to-arena-orange")}
                          {renderStatCard(<Gamepad className="w-6 h-6"/>, "Victoires/Défaites", `${gameStats.totalWins}/${gameStats.totalLosses}`, "from-arena-blue to-arena-orange")}
                          {renderStatCard(<Star className="w-6 h-6"/>, "Matchs Joués", gameStats.totalMatchesPlayed, "from-arena-blue to-arena-orange")}
                        </>
                      ) : <p className="text-center text-white/70">Aucune statistique disponible.</p>
                    }
                  </CardContent>
                </Card>
              )}

              <Card className="bg-arena-gray-800/80 border border-arena-gray-700 backdrop-blur-lg">
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Award className="w-5 h-5 text-arena-orange"/>Récompenses</CardTitle></CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {user?.rewards?.length ? user.rewards.map((badge, idx) => (
                    <Badge key={idx} variant="outline" className={`text-xs font-semibold ${getBadgeColor(badge.level || 'Bronze')}`}>
                      <Trophy className="w-3 h-3 mr-1.5" />
                      {badge.name}
                    </Badge>
                  )) : <p className="text-sm text-white/70">Aucune récompense pour le moment.</p>}
                </CardContent>
              </Card>
            </motion.div>

            {/* Right Column */}
            <motion.div className="lg:col-span-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 dark:bg-arena-gray/30 bg-gray-200 border dark:border-arena-gray/50 border-gray-300 p-1 rounded-lg">
                  <TabsTrigger value="profile" className="data-[state=active]:bg-arena-blue/20 data-[state=active]:text-arena-blue data-[state=active]:shadow-md"><User className="w-4 h-4 mr-2"/>Profil</TabsTrigger>
                  <TabsTrigger value="security" className="data-[state=active]:bg-arena-blue/20 data-[state=active]:text-arena-blue data-[state=active]:shadow-md"><Shield className="w-4 h-4 mr-2"/>Sécurité</TabsTrigger>
                </TabsList>
                
                <AnimatePresence mode="wait">
                  <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                    <TabsContent value="profile" className="mt-6">
                      <Card className="bg-arena-gray-800/80 border border-arena-gray-700 backdrop-blur-lg">
                        <CardHeader className="flex flex-row justify-between items-center">
                          <CardTitle className="text-xl">Informations Personnelles</CardTitle>
                          {!isEditing && <Button variant="outline" className="dark:border-arena-blue/50 border-arena-blue hover:bg-arena-blue/10" onClick={() => setIsEditing(true)}><Edit className="w-4 h-4 mr-2"/>Modifier</Button>}
                        </CardHeader>
                        <CardContent>
                          {isEditing ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1"><Label htmlFor="username">Nom d'utilisateur</Label><Input id="username" name="username" value={formData.username} onChange={handleFormChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/></div>
                                <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleFormChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/></div>
                                <div className="space-y-1"><Label htmlFor="phoneNumber">Téléphone</Label><Input id="phoneNumber" name="phoneNumber" value={formData.phoneNumber} onChange={handleFormChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/></div>
                                <div className="space-y-1"><Label htmlFor="country">Pays</Label><Select name="country" value={formData.country} onValueChange={(v) => handleSelectChange("country", v)}><SelectTrigger className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"><SelectValue/></SelectTrigger><SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                              </div>
                              <div className="space-y-1"><Label htmlFor="bio">Biographie</Label><Textarea id="bio" name="bio" value={formData.bio} onChange={handleFormChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/></div>
                              <div className="flex justify-end gap-2 pt-4">
                                <Button variant="outline" className="dark:border-arena-blue/50 border-arena-blue hover:bg-arena-blue/10" onClick={handleCancelEdit}>Annuler</Button>
                                <Button className="bg-arena-orange hover:bg-arena-orange/80 text-white" onClick={handleSaveProfile} disabled={isUploading}>{isUploading ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Enregistrer'}</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3 text-sm">
                              <p><strong className="font-medium dark:text-white/70 text-gray-500 w-32 inline-block">Nom d'utilisateur:</strong> {user?.username}</p>
                              <p><strong className="font-medium dark:text-white/70 text-gray-500 w-32 inline-block">Email:</strong> {user?.email}</p>
                              <p><strong className="font-medium dark:text-white/70 text-gray-500 w-32 inline-block">Téléphone:</strong> {user?.phoneNumber || 'N/A'}</p>
                              <p><strong className="font-medium dark:text-white/70 text-gray-500 w-32 inline-block">Pays:</strong> {user?.profile?.country || 'N/A'}</p>
                              <p><strong className="font-medium dark:text-white/70 text-gray-500 w-32 inline-block">Biographie:</strong> {user?.profile?.bio || 'N/A'}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="security" className="mt-6">
                      <Card className="bg-arena-gray-800/80 border border-arena-gray-700 backdrop-blur-lg">
                        <CardHeader><CardTitle className="text-xl">Changer le mot de passe</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-1 relative">
                            <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                            <Input id="currentPassword" name="currentPassword" type={showPassword.current ? 'text' : 'password'} value={passwords.currentPassword} onChange={handlePasswordChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/>
                            <Button variant="ghost" size="icon" className="absolute right-1 top-6 h-8 w-8" onClick={() => toggleShowPassword('current')}>{showPassword.current ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}</Button>
                          </div>
                          <div className="space-y-1 relative">
                            <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                            <Input id="newPassword" name="newPassword" type={showPassword.new ? 'text' : 'password'} value={passwords.newPassword} onChange={handlePasswordChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/>
                            <Button variant="ghost" size="icon" className="absolute right-1 top-6 h-8 w-8" onClick={() => toggleShowPassword('new')}>{showPassword.new ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}</Button>
                          </div>
                          <div className="space-y-1 relative">
                            <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                            <Input id="confirmPassword" name="confirmPassword" type={showPassword.confirm ? 'text' : 'password'} value={passwords.confirmPassword} onChange={handlePasswordChange} className="dark:bg-arena-gray/50 bg-white border-gray-300 dark:border-arena-gray"/>
                            <Button variant="ghost" size="icon" className="absolute right-1 top-6 h-8 w-8" onClick={() => toggleShowPassword('confirm')}>{showPassword.confirm ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}</Button>
                          </div>
                          <div className="flex justify-end pt-2">
                            <Button className="bg-arena-orange hover:bg-arena-orange/80 text-white" onClick={handleUpdatePassword} disabled={isUpdatingPassword}>{isUpdatingPassword ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Mettre à jour'}</Button>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </motion.div>
                </AnimatePresence>
              </Tabs>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;