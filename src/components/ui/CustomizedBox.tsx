import { ReactNode } from "react";
import { View, ViewStyle, StyleSheet } from "react-native";

interface CustomizedBoxProps {
    children: ReactNode,
    style?: ViewStyle
}

export function CustomizedBox ({children, style}:CustomizedBoxProps) {
    return (
        <View style={[styles.box, style]}>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    box: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        gap: 12, // Dá um espaçamento automático entre os itens de dentro
        // Sombra leve (iOS e Android)
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
}})