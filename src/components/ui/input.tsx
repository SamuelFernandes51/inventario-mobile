import { TextInput, StyleSheet,TextInputProps } from "react-native";

export function CustomInput(props: TextInputProps) {
    return (
        <TextInput
        style={styles.input}
        placeholderTextColor="#888"
        {...props}
        >
        </TextInput>
    )
}

const styles = StyleSheet.create({
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 12,
    }
});