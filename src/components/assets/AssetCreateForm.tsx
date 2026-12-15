import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/Toast';
import { useAsync } from '@/hooks/useAsync';
import { createAsset } from '@/services/assets';
import { listCategories } from '@/services/categories';
import { listSectorLocations } from '@/services/sectors';
import { getErrorMessage } from '@/lib/http';
import { parseBrazilianDate, parseCurrencyToCents } from '@/lib/format';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import type { CreateAssetPayload, LocalImage } from '@/types/api';

type FieldErrors = {
  name?: string;
  description?: string;
  model?: string;
  serialNumber?: string;
  purchaseValue?: string;
  purchaseDate?: string;
  warrantyDate?: string;
};

type AssetCreateFormProps = {
  onSaved: () => void;
};

export function AssetCreateForm({ onSaved }: AssetCreateFormProps) {
  const { showToast } = useToast();
  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useAsync(listCategories, 'categories');
  const {
    data: sectors,
    loading: sectorsLoading,
    error: sectorsError,
    reload: reloadSectors,
  } = useAsync(listSectorLocations, 'sectors');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [sectorLocationId, setSectorLocationId] = useState<number | null>(null);
  const [purchaseValue, setPurchaseValue] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [warrantyDate, setWarrantyDate] = useState('');
  const [image, setImage] = useState<LocalImage | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeSectors = useMemo(
    () => (sectors ?? []).filter((sector) => sector.isActive),
    [sectors],
  );
  const selectedSector = useMemo(
    () => activeSectors.find((sector) => sector.id === sectorLocationId) ?? null,
    [activeSectors, sectorLocationId],
  );

  const pickImage = async () => {
    setFormError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFormError('Permita o acesso às fotos para anexar a imagem do equipamento.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) return;
    const selectedImage = result.assets[0];
    setImage({
      uri: selectedImage.uri,
      name: selectedImage.fileName ?? `ativo-${Date.now()}.jpg`,
      type: selectedImage.mimeType ?? 'image/jpeg',
    });
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};

    if (name.trim().length === 0) next.name = 'Informe o nome do equipamento.';
    if (description.trim().length === 0) next.description = 'Informe uma descrição.';
    if (model.trim().length === 0) next.model = 'Informe o modelo.';
    if (serialNumber.trim().length === 0) next.serialNumber = 'Informe o número de série.';

    if (purchaseValue.trim().length > 0 && parseCurrencyToCents(purchaseValue) === null) {
      next.purchaseValue = 'Valor inválido. Use o formato 1.500,00.';
    }
    if (purchaseDate.trim().length > 0 && parseBrazilianDate(purchaseDate) === null) {
      next.purchaseDate = 'Data inválida. Use o formato dd/mm/aaaa.';
    }
    if (warrantyDate.trim().length > 0 && parseBrazilianDate(warrantyDate) === null) {
      next.warrantyDate = 'Data inválida. Use o formato dd/mm/aaaa.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setFormError(null);
    if (!validate()) return;

    const payload: CreateAssetPayload = {
      name: name.trim(),
      description: description.trim(),
      model: model.trim(),
      serialNumber: serialNumber.trim(),
      categoryId: categoryId ?? undefined,
      location: selectedSector?.location,
      currentSector: selectedSector?.currentSector,
      purchaseValue: parseCurrencyToCents(purchaseValue) ?? undefined,
      purchaseDate: parseBrazilianDate(purchaseDate) ?? undefined,
      warrantyDate: parseBrazilianDate(warrantyDate) ?? undefined,
    };

    setSubmitting(true);
    try {
      await createAsset(payload, image);
      showToast('Equipamento cadastrado com sucesso.', 'success');
      onSaved();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.form}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Identificação</Text>

        <Input
          label="Nome"
          placeholder="ex.: Notebook Dell Latitude"
          value={name}
          onChangeText={setName}
          error={errors.name}
          required
          maxLength={191}
        />
        <Input
          label="Descrição"
          placeholder="ex.: Notebook para uso administrativo"
          value={description}
          onChangeText={setDescription}
          error={errors.description}
          required
          maxLength={191}
        />
        <Input
          label="Modelo"
          placeholder="ex.: Latitude 5420"
          value={model}
          onChangeText={setModel}
          error={errors.model}
          required
          maxLength={30}
        />
        <Input
          label="Número de série"
          placeholder="ex.: SN123456789"
          value={serialNumber}
          onChangeText={setSerialNumber}
          error={errors.serialNumber}
          required
          autoCapitalize="characters"
          maxLength={100}
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Categoria</Text>
          {categoriesLoading ? (
            <Text style={styles.hint}>Carregando categorias...</Text>
          ) : categoriesError ? (
            <View style={styles.loadError}>
              <Text style={styles.errorText}>{categoriesError}</Text>
              <Button
                label="Tentar novamente"
                variant="outline"
                size="sm"
                onPress={reloadCategories}
              />
            </View>
          ) : (categories ?? []).filter((category) => category.active).length === 0 ? (
            <Text style={styles.hint}>
              Nenhuma categoria disponível. A categoria padrão será usada.
            </Text>
          ) : (
            <View style={styles.chipRow}>
              {(categories ?? [])
                .filter((category) => category.active)
                .map((category) => (
                  <Chip
                    key={category.categoryId}
                    label={category.name}
                    active={categoryId === category.categoryId}
                    onPress={() =>
                      setCategoryId((current) =>
                        current === category.categoryId ? null : category.categoryId,
                      )
                    }
                  />
                ))}
            </View>
          )}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Localização</Text>

        {sectorsLoading ? (
          <Text style={styles.hint}>Carregando setores e localizações...</Text>
        ) : sectorsError ? (
          <View style={styles.loadError}>
            <Text style={styles.errorText}>{sectorsError}</Text>
            <Button
              label="Tentar novamente"
              variant="outline"
              size="sm"
              onPress={reloadSectors}
            />
          </View>
        ) : activeSectors.length === 0 ? (
          <Text style={styles.hint}>
            Nenhuma combinação de setor e local está cadastrada. O padrão do sistema será usado.
          </Text>
        ) : (
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Selecione o setor e a localização</Text>
            {activeSectors.map((sector) => {
              const active = sector.id === sectorLocationId;
              return (
                <Pressable
                  key={sector.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${sector.currentSector}, ${sector.location}`}
                  onPress={() => setSectorLocationId(active ? null : sector.id)}
                  style={[styles.sectorOption, active && styles.sectorOptionActive]}
                >
                  <View style={styles.sectorText}>
                    <Text style={styles.sectorTitle}>{sector.currentSector}</Text>
                    <Text style={styles.sectorSubtitle}>{sector.location}</Text>
                  </View>
                  <Feather
                    name={active ? 'check-circle' : 'circle'}
                    size={16}
                    color={active ? colors.mint : colors.textSecondary}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Aquisição e garantia</Text>
        <Input
          label="Valor de compra"
          placeholder="ex.: 3.500,00"
          value={purchaseValue}
          onChangeText={setPurchaseValue}
          error={errors.purchaseValue}
          keyboardType="numeric"
        />
        <View style={styles.dateRow}>
          <Input
            label="Data de compra"
            placeholder="dd/mm/aaaa"
            value={purchaseDate}
            onChangeText={setPurchaseDate}
            error={errors.purchaseDate}
            keyboardType="numeric"
            containerStyle={styles.dateField}
          />
          <Input
            label="Garantia até"
            placeholder="dd/mm/aaaa"
            value={warrantyDate}
            onChangeText={setWarrantyDate}
            error={errors.warrantyDate}
            keyboardType="numeric"
            containerStyle={styles.dateField}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Foto do equipamento</Text>
        {image ? (
          <View style={styles.imagePreview}>
            <Image source={{ uri: image.uri }} style={styles.image} contentFit="cover" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remover foto"
              onPress={() => setImage(null)}
              style={styles.removeImage}
            >
              <Feather name="trash-2" size={16} color={colors.errorText} />
              <Text style={styles.removeText}>Remover foto</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Anexar foto do equipamento"
            onPress={pickImage}
            style={({ pressed }) => [styles.upload, pressed && styles.uploadPressed]}
          >
            <Feather name="upload" size={22} color={colors.accentIcon} />
            <Text style={styles.uploadTitle}>Anexar foto</Text>
            <Text style={styles.uploadHint}>Opcional · JPG ou PNG</Text>
          </Pressable>
        )}
        {image ? (
          <Button
            label="Trocar foto"
            variant="outline"
            size="sm"
            onPress={pickImage}
          />
        ) : null}
      </View>

      {formError ? (
        <View style={styles.errorBox}>
          <Feather name="alert-circle" size={16} color={colors.errorText} />
          <Text style={styles.errorText}>{formError}</Text>
        </View>
      ) : null}

      <Button label="Cadastrar equipamento" onPress={handleSubmit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  card: {
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  sectionTitle: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
  },
  fieldGroup: { gap: spacing.sm },
  fieldLabel: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sectorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  sectorOptionActive: {
    borderColor: colors.accentIcon,
    backgroundColor: colors.filterActiveBg,
  },
  sectorText: { flex: 1, gap: 2 },
  sectorTitle: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textPrimary,
  },
  sectorSubtitle: { ...typography.label, color: colors.textSecondary },
  dateRow: { flexDirection: 'row', gap: spacing.md },
  dateField: { flex: 1 },
  upload: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xl,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
  },
  uploadPressed: { backgroundColor: colors.surfaceHover },
  uploadTitle: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textPrimary,
  },
  uploadHint: { ...typography.label, color: colors.textSecondary },
  imagePreview: { gap: spacing.sm },
  image: {
    width: '100%',
    height: 180,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
  },
  removeImage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  removeText: { ...typography.label, color: colors.errorText },
  loadError: { gap: spacing.sm },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  errorText: { ...typography.label, color: colors.errorText, flex: 1 },
  hint: { ...typography.label, color: colors.textSecondary },
});
