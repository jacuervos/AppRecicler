import {Alert, Linking} from 'react-native';

export const WHATSAPP_SUPPORT_NUMBER = '573178874640';

export const openWhatsApp = async (
  message: string,
  phoneNumber: string = WHATSAPP_SUPPORT_NUMBER,
): Promise<void> => {
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`;
  const webWhatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  try {
    const supported = await Linking.canOpenURL(whatsappUrl);
    if (supported) {
      await Linking.openURL(whatsappUrl);
      return;
    }

    const webSupported = await Linking.canOpenURL(webWhatsappUrl);
    if (webSupported) {
      await Linking.openURL(webWhatsappUrl);
      return;
    }

    Alert.alert('Error', 'WhatsApp no está instalado en este dispositivo');
  } catch (error) {
    console.error('Error opening WhatsApp:', error);
    Alert.alert('Error', 'No se pudo abrir WhatsApp');
  }
};
