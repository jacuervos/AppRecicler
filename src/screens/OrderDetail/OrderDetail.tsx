import React, {ReactElement, useEffect, useState} from 'react';
import {ScrollView, Text, TouchableOpacity, View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/FontAwesome5';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {colors} from '../../utils/constants';
import {RootStackParamList} from '../../types/navigation';
import {OrderTypeWaste} from '../../types/order.types';
import orderDetailStyles from './styles';

type OrderDetailRouteProp = RouteProp<RootStackParamList, 'OrderDetail'>;
type OrderDetailNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ADDRESS_CACHE_PREFIX = 'point_reverse_geocode:';
const ADDRESS_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const formatDate = (dateString?: string) => {
  if (!dateString) {
    return 'Sin fecha';
  }
  const normalized = dateString.includes('T')
    ? dateString
    : dateString.replace(' ', 'T');
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const statusColor = (name?: string, apiColor?: string) => {
  if (apiColor) {
    return apiColor;
  }
  const value = (name ?? '').toLowerCase();
  if (value.includes('complet') || value.includes('finaliz')) {
    return colors.primary;
  }
  if (
    value.includes('pendi') ||
    value.includes('asignad') ||
    value.includes('inici')
  ) {
    return '#FFA500';
  }
  if (value.includes('cancel')) {
    return colors.error;
  }
  return colors.gray;
};

const materialName = (item: OrderTypeWaste) =>
  item.type_waste_name ||
  item.name ||
  item.type_waste ||
  `Material #${item.type_waste_id}`;

const OrderDetail = (): ReactElement => {
  const navigation = useNavigation<OrderDetailNavigationProp>();
  const route = useRoute<OrderDetailRouteProp>();
  const {order} = route.params;
  const [address, setAddress] = useState(
    order.address || 'Buscando dirección...',
  );

  const materials =
    (order.items?.length ? order.items : order.type_waste) ?? [];
  const totalWeight = materials.reduce(
    (sum, item) => sum + (Number(item.weight) || 0),
    0,
  );
  const totalPoints = materials.reduce(
    (sum, item) => sum + (Number(item.points) || 0),
    0,
  );
  const userName =
    order.user?.name ||
    order.user?.email ||
    (order.user?.id ? `Usuario #${order.user.id}` : null);
  const userPhone = order.user?.phone || order.user?.phone_number || null;
  const userEmail = order.user?.email || null;
  const stateName = order.state?.name || order.status || 'Desconocido';

  useEffect(() => {
    let cancelled = false;

    const loadAddress = async () => {
      if (order.address && order.address.trim().length > 0) {
        setAddress(order.address.trim());
        return;
      }

      const latitude = Number(order?.latitude);
      const longitude = Number(order?.longitude);

      if (
        order?.latitude == null ||
        order?.longitude == null ||
        Number.isNaN(latitude) ||
        Number.isNaN(longitude)
      ) {
        setAddress('Dirección no disponible');
        return;
      }

      const fallbackCoords = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      const cacheKey = `${ADDRESS_CACHE_PREFIX}${latitude.toFixed(5)}:${longitude.toFixed(5)}`;

      try {
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as {
            address: string;
            timestamp: number;
          };
          if (
            Date.now() - parsed.timestamp < ADDRESS_CACHE_TTL_MS &&
            parsed.address
          ) {
            if (!cancelled) {
              setAddress(parsed.address);
            }
            return;
          }
        }

        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;
        const res = await fetch(url, {
          headers: {
            Accept: 'application/json',
            'Accept-Language': 'es',
            'User-Agent': 'AppRecicler/1.0',
          },
        });
        const data = await res.json();
        const resolved =
          data?.display_name || data?.name || fallbackCoords;

        if (!cancelled) {
          setAddress(resolved);
        }

        await AsyncStorage.setItem(
          cacheKey,
          JSON.stringify({address: resolved, timestamp: Date.now()}),
        );
      } catch (error) {
        if (!cancelled) {
          setAddress(fallbackCoords);
        }
      }
    };

    loadAddress();

    return () => {
      cancelled = true;
    };
  }, [order]);

  return (
    <View style={orderDetailStyles.container}>
      <View style={orderDetailStyles.header}>
        <TouchableOpacity
          style={orderDetailStyles.backButton}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={18} color={colors.primary} />
        </TouchableOpacity>
        <Text style={orderDetailStyles.headerTitle}>Detalle</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={orderDetailStyles.content}>
        <View style={orderDetailStyles.hero}>
          <Text style={orderDetailStyles.orderId}>Orden #{order.id}</Text>
          <View style={orderDetailStyles.heroRow}>
            <View
              style={[
                orderDetailStyles.statusBadge,
                {backgroundColor: statusColor(stateName, order.state?.color)},
              ]}>
              <Text style={orderDetailStyles.statusText}>
                {stateName.toUpperCase()}
              </Text>
            </View>
            <Text style={orderDetailStyles.dateText}>
              {formatDate(order.date)}
            </Text>
          </View>
        </View>

        <View style={orderDetailStyles.section}>
          <Text style={orderDetailStyles.sectionTitle}>Recogida</Text>
          <View style={orderDetailStyles.row}>
            <Icon
              name="map-marker-alt"
              size={14}
              color={colors.primary}
              style={orderDetailStyles.rowIcon}
            />
            <Text style={orderDetailStyles.rowText}>{address}</Text>
          </View>
        </View>

        <View style={orderDetailStyles.section}>
          <Text style={orderDetailStyles.sectionTitle}>Usuario</Text>
          {order.user ? (
            <>
              <View style={orderDetailStyles.row}>
                <Icon
                  name="user"
                  size={14}
                  color={colors.primary}
                  style={orderDetailStyles.rowIcon}
                />
                <Text style={orderDetailStyles.rowText}>
                  {userName ?? 'Usuario no disponible'}
                </Text>
              </View>
              {!!userPhone && (
                <View style={orderDetailStyles.row}>
                  <Icon
                    name="phone"
                    size={14}
                    color={colors.primary}
                    style={orderDetailStyles.rowIcon}
                  />
                  <Text style={orderDetailStyles.rowText}>{userPhone}</Text>
                </View>
              )}
              {!!userEmail && userEmail !== userName && (
                <View style={orderDetailStyles.row}>
                  <Icon
                    name="envelope"
                    size={14}
                    color={colors.primary}
                    style={orderDetailStyles.rowIcon}
                  />
                  <Text style={orderDetailStyles.rowText}>{userEmail}</Text>
                </View>
              )}
            </>
          ) : (
            <Text style={orderDetailStyles.muted}>Usuario no disponible</Text>
          )}
        </View>

        <View style={orderDetailStyles.section}>
          <Text style={orderDetailStyles.sectionTitle}>Materiales</Text>
          {materials.length === 0 ? (
            <Text style={orderDetailStyles.muted}>
              Sin materiales registrados
            </Text>
          ) : (
            materials.map(item => (
              <View key={item.id} style={orderDetailStyles.materialRow}>
                <Text style={orderDetailStyles.materialName}>
                  {materialName(item)}
                </Text>
                <Text style={orderDetailStyles.materialMeta}>
                  {item.weight} kg
                </Text>
                <Text style={orderDetailStyles.materialPoints}>
                  {item.points} pts
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={orderDetailStyles.summary}>
          <View style={orderDetailStyles.summaryItem}>
            <Text style={orderDetailStyles.summaryLabel}>Peso total</Text>
            <Text style={orderDetailStyles.summaryValue}>
              {totalWeight.toFixed(1)} kg
            </Text>
          </View>
          <View style={orderDetailStyles.summaryItem}>
            <Text style={orderDetailStyles.summaryLabel}>Puntos</Text>
            <Text style={orderDetailStyles.summaryValue}>{totalPoints}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default OrderDetail;
