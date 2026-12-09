import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import useAuthStore from '../../store/authStore';
import {colors, fontFamily, shadows} from '../../utils/constants';

export const PendingApprovalModal: React.FC = () => {
  const userInfo = useAuthStore(state => state.userInfo);
  const refreshUserInfo = useAuthStore(state => state.getUserInfo);
  const [dismissed, setDismissed] = useState(false);
  const [checking, setChecking] = useState(false);

  const collectorState = userInfo?.collector?.state;
  const stateName = collectorState?.name?.trim() ?? '';
  const isApproved = stateName.toLowerCase() === 'habilitado';
  const shouldShow = Boolean(stateName) && !isApproved && !dismissed;

  useEffect(() => {
    if (stateName && !isApproved) {
      setDismissed(false);
    }
  }, [userInfo?.id, stateName, isApproved]);

  const handleCheckStatus = async () => {
    try {
      setChecking(true);
      await refreshUserInfo();
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'No se pudo verificar el estado de tu cuenta.',
      );
    } finally {
      setChecking(false);
    }
  };

  if (!shouldShow) {
    return null;
  }

  const badgeColor = collectorState?.color || '#FFA500';
  const isPending = stateName.toLowerCase().includes('pendiente');

  return (
    <Modal
      visible={shouldShow}
      transparent
      animationType="fade"
      onRequestClose={() => setDismissed(true)}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={[styles.iconContainer, {backgroundColor: `${badgeColor}20`}]}>
            <Icon
              name={isPending ? 'clock' : 'exclamation-circle'}
              size={34}
              color={badgeColor}
            />
          </View>

          <Text style={styles.title}>
            {isPending ? 'Cuenta pendiente de aprobación' : 'Cuenta no habilitada'}
          </Text>

          <View style={[styles.stateBadge, {backgroundColor: badgeColor}]}>
            <Text style={styles.stateBadgeText}>{stateName}</Text>
          </View>

          <Text style={styles.message}>
            {isPending
              ? 'Tu registro como recolector está en revisión. No podrás recibir órdenes hasta que tu cuenta sea aprobada por un administrador.'
              : `Tu cuenta de recolector se encuentra en estado "${stateName}". No podrás recibir órdenes hasta que sea aprobada.`}
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleCheckStatus}
              disabled={checking}>
              {checking ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={styles.secondaryButtonText}>Verificar estado</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => setDismissed(true)}>
              <Text style={styles.primaryButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    ...shadows.lg,
  },
  iconContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: fontFamily.fontFamilyBold,
    color: colors.black,
    textAlign: 'center',
    marginBottom: 10,
  },
  stateBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    marginBottom: 14,
  },
  stateBadgeText: {
    fontSize: 13,
    fontFamily: fontFamily.fontFamilyBold,
    color: colors.white,
  },
  message: {
    fontSize: 15,
    fontFamily: fontFamily.fontFamilyRegular,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 22,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 15,
    fontFamily: fontFamily.fontFamilyBold,
  },
  secondaryButton: {
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: fontFamily.fontFamilySemiBold,
  },
});
