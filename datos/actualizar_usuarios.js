const origen = db.getSiblingDB("contentflow");
const destino = db.getSiblingDB("contentflow_analitica");
// T2, T3, T5 y T6
// Actividad y segmentacion de usuarios

origen.usuarios.aggregate([
    {
        $lookup: {
            from: "publicaciones",
            localField: "_id",
            foreignField: "usuario_id",
            as: "pubs"
        }
    },
    {
        $lookup: {
            from: "reacciones_limpias",
            localField: "_id",
            foreignField: "usuario_id",
            as: "reacs"
        }
    },
    {
        $lookup: {
            from: "comentarios",
            localField: "_id",
            foreignField: "usuario_id",
            as: "coms"
        }
    },
    {
        $set: {
            pais: {
                $toLower: {
                    $trim: { input: "$pais" }
                }
            },
            interacciones: {
                $add: [
                    { $size: "$pubs" },
                    { $size: "$reacs" },
                    {
                        $size: {
                            $filter: {
                                input: "$coms",
                                as: "c",
                                cond: {
                                    $ne: [
                                        {
                                            $trim: {
                                                input: {
                                                    $ifNull: ["$$c.comentario", ""]
                                                }
                                            }
                                        },
                                        ""
                                    ]
                                }
                            }
                        }
                    }
                ]
            }
        }
    },
    {
        $set: {
            pais: {
                $concat: [
                    { $toUpper: { $substrCP: ["$pais", 0, 1] } },
                    {
                        $substrCP: [
                            "$pais",
                            1,
                            { $strLenCP: "$pais" }
                        ]
                    }
                ]
            },
            segmento: {
                $switch: {
                    branches: [
                        {
                            case: { $gte: ["$interacciones", 40] },
                            then: "Alto"
                        },
                        {
                            case: { $gte: ["$interacciones", 10] },
                            then: "Medio"
                        },
                        {
                            case: { $gte: ["$interacciones", 1] },
                            then: "Bajo"
                        }
                    ],
                    default: "Inactivo"
                }
            }
        }
    },
    {
        $project: {
            _id: 1,
            nombre: 1,
            pais: 1,
            dispositivo: 1,
            interacciones: 1,
            segmento: 1
        }
    },
    {
        $out: {
            db: "contentflow_analitica",
            coll: "actividad_usuario"
        }
    }
]).toArray();

print("Actividad de usuarios: " +
    destino.actividad_usuario.countDocuments({}));