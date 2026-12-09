import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator, Image,
} from 'react-native';
import React, {ReactElement, useEffect} from 'react';
import {colors, fontFamily} from '../../utils/constants';
import {useAuth} from '../../hooks/useAuth';
import {openWhatsApp} from '../../functions/WhatsApp';
import Icon from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

type RootStackParamList = {
  InitView: undefined;
  Tab: undefined;
  Account: undefined;
};

/**
 * @component Account View
 * @return {ReactElement} - React component
 */
export const Account = (): ReactElement => {
  const {userInfo, logout, isLoading} = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    if (!isLoading && !userInfo) {
      navigation.reset({
        index: 0,
        routes: [{name: 'InitView'}],
      });
    }
  }, [isLoading, userInfo, navigation]);

  const handleEditProfile = () => {
    const message = `Hola, soy ${userInfo?.name ?? 'Recolector'} (Documento: ${
      userInfo?.identification ?? 'No disponible'
    }). Quiero editar mi perfil, los datos que deseo cambiar son: `;
    openWhatsApp(message);
  };

  const handleHelpSupport = () => {
    const message = `Hola, soy ${userInfo?.name ?? 'Recolector'}. Necesito ayuda con la aplicación de recolector.`;
    openWhatsApp(message);
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              navigation.reset({
                index: 0,
                routes: [{name: 'InitView'}],
              });
            } catch (error) {
              console.error('Account logout error:', error);
              Alert.alert('Error', 'No se pudo cerrar sesión');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando información...</Text>
      </View>
    );
  }

  if (!userInfo) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Redirigiendo al inicio de sesión...</Text>
      </View>
    );
  }

  const collectorState = userInfo.collector?.state;
  const displayStateName =
    collectorState?.name || userInfo.state?.name || 'Desconocido';
  const displayStateColor =
    collectorState?.color || userInfo.state?.color || colors.gray;

  const getStateIcon = (stateName: string) => {
    const normalized = stateName.toLowerCase();
    if (normalized.includes('habilit') && !normalized.includes('deshabilit') && !normalized.includes('inhabilit')) {
      return 'check-circle';
    }
    if (normalized.includes('pendient')) {
      return 'clock';
    }
    if (normalized.includes('rechaz') || normalized.includes('deshabilit') || normalized.includes('inhabilit')) {
      return 'times-circle';
    }
    return 'info-circle';
  };

  return (
    <View style={styles.container}>
      {/* Botón de regreso */}
      <View style={styles.backButtonContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
      {/* Header con gradiente */}
      <LinearGradient
        style={styles.header}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        colors={[colors.primary, '#45A049']}>
        <View style={styles.profileImageContainer}>
          <Image
            source={
              userInfo.photo
                ? {uri: userInfo.photo}
                : require('../../../assets/images/login.png')
            }
            style={styles.imageProfile}
          />
        </View>
        <Text style={styles.welcomeText}>¡Hola, {userInfo.name}!</Text>
        <View style={styles.roleContainer}>
          <Text style={styles.roleText}>{userInfo.rol.name}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Información Personal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Información Personal</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Icon name="envelope" size={16} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Correo Electrónico</Text>
                <Text style={styles.infoValue}>{userInfo.email}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Icon name="phone" size={16} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Teléfono</Text>
                <Text style={styles.infoValue}>{userInfo.phone}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Icon name="id-card" size={16} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Identificación</Text>
                <Text style={styles.infoValue}>{userInfo.identification}</Text>
              </View>
            </View>

            {userInfo.address && (
              <View style={styles.infoRow}>
                <Icon name="map-marker-alt" size={16} color={colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Dirección</Text>
                  <Text style={styles.infoValue}>{userInfo.address}</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Estado de la Cuenta */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estado de la Cuenta</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Icon name={getStateIcon(displayStateName)} size={16} color={displayStateColor} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Estado</Text>
                <Text style={[styles.stateValue, {color: displayStateColor}]}>
                  {displayStateName}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Icon name="user-tag" size={16} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Rol</Text>
                <Text style={styles.infoValue}>{userInfo.rol.name}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Icon name="hashtag" size={16} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>ID de Usuario</Text>
                <Text style={styles.infoValue}>{userInfo.id}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Opciones de Cuenta */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Opciones</Text>

          <TouchableOpacity style={styles.optionButton} onPress={handleEditProfile}>
            <Icon name="edit" size={16} color={colors.primary} />
            <Text style={styles.optionText}>Editar Perfil</Text>
            <Icon name="chevron-right" size={12} color={colors.gray} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionButton} onPress={handleHelpSupport}>
            <Icon name="question-circle" size={16} color={colors.primary} />
            <Text style={styles.optionText}>Ayuda y Soporte</Text>
            <Icon name="chevron-right" size={12} color={colors.gray} />
          </TouchableOpacity>
        </View>

        {/* Botón de Cerrar Sesión */}
        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Icon name="sign-out-alt" size={16} color={colors.white} />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  backButtonContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: fontFamily.fontFamilyRegular,
    color: colors.text,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 15,
    fontSize: 16,
    fontFamily: fontFamily.fontFamilyRegular,
    color: colors.text,
    textAlign: 'center',
  },
  header: {
    paddingTop: 40,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  profileImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  welcomeText: {
    fontSize: 24,
    fontFamily: fontFamily.fontFamilyBold,
    color: colors.white,
    marginBottom: 10,
  },
  roleContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  roleText: {
    fontSize: 14,
    fontFamily: fontFamily.fontFamilySemiBold,
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: fontFamily.fontFamilyBold,
    color: colors.black,
    marginBottom: 15,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoContent: {
    marginLeft: 15,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: fontFamily.fontFamilyRegular,
    color: colors.gray,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontFamily: fontFamily.fontFamilySemiBold,
    color: colors.black,
  },
  stateValue: {
    fontSize: 16,
    fontFamily: fontFamily.fontFamilyBold,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  optionText: {
    flex: 1,
    marginLeft: 15,
    fontSize: 16,
    fontFamily: fontFamily.fontFamilyRegular,
    color: colors.black,
  },
  logoutSection: {
    marginTop: 30,
    marginBottom: 40,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC3545',
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  logoutText: {
    marginLeft: 10,
    fontSize: 16,
    fontFamily: fontFamily.fontFamilyBold,
    color: colors.white,
  },
  imageProfile: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
});
